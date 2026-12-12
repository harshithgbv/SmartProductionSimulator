package test;

import com.smartproduction.SmartProductionApplication;
import com.smartproduction.api.dto.ApiResponse;
import com.smartproduction.api.dto.LogListResponse;
import com.smartproduction.api.dto.SimulationStateResponse;
import com.smartproduction.api.dto.StartSimulationRequest;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(classes = SmartProductionApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class SimulationApiIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private TestRestTemplate restTemplate;

    private String getBaseUrl() {
        return "http://localhost:" + port + "/api/simulation";
    }

    @Test
    @Order(1)
    public void testInitialStatusIsUnstarted() {
        ResponseEntity<SimulationStateResponse> response = restTemplate.getForEntity(
                getBaseUrl() + "/status", SimulationStateResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getStatus()).isEqualTo("UNSTARTED");
        assertThat(response.getBody().getBufferCapacity()).isEqualTo(5);
        assertThat(response.getBody().getInvariants().get("producedEqualsConsumedPlusRemaining")).isTrue();
        assertThat(response.getBody().getInvariants().get("logicalSlotsEqualCapacity")).isTrue();
    }

    @Test
    @Order(2)
    public void testValidationInvalidInputs() {
        // Capacity <= 0
        StartSimulationRequest badCap = new StartSimulationRequest(0, 10);
        ResponseEntity<String> resp1 = restTemplate.postForEntity(getBaseUrl() + "/start", badCap, String.class);
        assertThat(resp1.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        // totalItems <= 0
        StartSimulationRequest badItems = new StartSimulationRequest(5, -1);
        ResponseEntity<String> resp2 = restTemplate.postForEntity(getBaseUrl() + "/start", badItems, String.class);
        assertThat(resp2.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @Order(3)
    public void testStartWithEmptyOrMissingBody() {
        ResponseEntity<ApiResponse> response = restTemplate.postForEntity(
                getBaseUrl() + "/start", null, ApiResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().isSuccess()).isTrue();
        assertThat(response.getBody().getStatus()).isEqualTo("RUNNING");
    }

    @Test
    @Order(4)
    public void testDuplicateStartReturnsConflict() {
        StartSimulationRequest req = new StartSimulationRequest(5, 10);
        ResponseEntity<ApiResponse> response = restTemplate.postForEntity(
                getBaseUrl() + "/start", req, ApiResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().isSuccess()).isFalse();
    }

    @Test
    @Order(5)
    public void testResetWhileRunningIsRejected() {
        ResponseEntity<ApiResponse> resetResp = restTemplate.postForEntity(
                getBaseUrl() + "/reset", null, ApiResponse.class);
        assertThat(resetResp.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(resetResp.getBody().isSuccess()).isFalse();
    }

    @Test
    @Order(6)
    public void testPauseWhileRunning() throws InterruptedException {
        Thread.sleep(800);

        ResponseEntity<ApiResponse> pauseResp = restTemplate.postForEntity(
                getBaseUrl() + "/pause", null, ApiResponse.class);
        assertThat(pauseResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(pauseResp.getBody().isSuccess()).isTrue();

        int pauseWait = 0;
        ResponseEntity<SimulationStateResponse> statusResp;
        do {
            Thread.sleep(200);
            pauseWait++;
            statusResp = restTemplate.getForEntity(getBaseUrl() + "/status", SimulationStateResponse.class);
        } while (!"PAUSED".equals(statusResp.getBody().getStatus()) && pauseWait < 20);

        assertThat(statusResp.getBody().getStatus()).isEqualTo("PAUSED");
    }

    @Test
    @Order(7)
    public void testStopWhilePaused() throws InterruptedException {
        // Stop while PAUSED
        ResponseEntity<ApiResponse> stopResp = restTemplate.postForEntity(
                getBaseUrl() + "/stop", null, ApiResponse.class);
        assertThat(stopResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        int stopWait = 0;
        ResponseEntity<SimulationStateResponse> stoppedStatus;
        do {
            Thread.sleep(200);
            stopWait++;
            stoppedStatus = restTemplate.getForEntity(getBaseUrl() + "/status", SimulationStateResponse.class);
        } while (!"STOPPED".equals(stoppedStatus.getBody().getStatus()) && stopWait < 20);

        assertThat(stoppedStatus.getBody().getStatus()).isEqualTo("STOPPED");
    }

    @Test
    @Order(8)
    public void testStopWhenAlreadyStoppedReturnsBadRequest() {
        ResponseEntity<ApiResponse> stopResp = restTemplate.postForEntity(
                getBaseUrl() + "/stop", null, ApiResponse.class);
        assertThat(stopResp.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(stopResp.getBody().isSuccess()).isFalse();
    }

    @Test
    @Order(9)
    public void testResetAfterStopped() {
        ResponseEntity<ApiResponse> resetResp = restTemplate.postForEntity(
                getBaseUrl() + "/reset", null, ApiResponse.class);
        assertThat(resetResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(resetResp.getBody().isSuccess()).isTrue();

        ResponseEntity<SimulationStateResponse> statusResp = restTemplate.getForEntity(
                getBaseUrl() + "/status", SimulationStateResponse.class);
        assertThat(statusResp.getBody().getStatus()).isEqualTo("UNSTARTED");
    }

    @Test
    @Order(10)
    public void testStopWhileRunning() throws InterruptedException {
        StartSimulationRequest req = new StartSimulationRequest(5, 10);
        ResponseEntity<ApiResponse> startResp = restTemplate.postForEntity(
                getBaseUrl() + "/start", req, ApiResponse.class);
        assertThat(startResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        Thread.sleep(800);
        ResponseEntity<ApiResponse> stopResp = restTemplate.postForEntity(
                getBaseUrl() + "/stop", null, ApiResponse.class);
        assertThat(stopResp.getStatusCode()).isEqualTo(HttpStatus.OK);

        int stopWait = 0;
        ResponseEntity<SimulationStateResponse> stoppedStatus;
        do {
            Thread.sleep(200);
            stopWait++;
            stoppedStatus = restTemplate.getForEntity(getBaseUrl() + "/status", SimulationStateResponse.class);
        } while (!"STOPPED".equals(stoppedStatus.getBody().getStatus()) && stopWait < 20);

        assertThat(stoppedStatus.getBody().getStatus()).isEqualTo("STOPPED");

        // Clean up reset
        restTemplate.postForEntity(getBaseUrl() + "/reset", null, ApiResponse.class);
    }

    @Test
    @Order(11)
    public void testFullCompletionAndInvariants() throws InterruptedException {
        StartSimulationRequest req = new StartSimulationRequest(5, 10);
        restTemplate.postForEntity(getBaseUrl() + "/start", req, ApiResponse.class);

        int maxWaitSeconds = 15;
        int waited = 0;
        ResponseEntity<SimulationStateResponse> statusResp;
        do {
            Thread.sleep(1000);
            waited++;
            statusResp = restTemplate.getForEntity(getBaseUrl() + "/status", SimulationStateResponse.class);
        } while (!"COMPLETED".equals(statusResp.getBody().getStatus()) && waited < maxWaitSeconds);

        assertThat(statusResp.getBody().getStatus()).isEqualTo("COMPLETED");
        assertThat(statusResp.getBody().getProducedCount()).isEqualTo(10);
        assertThat(statusResp.getBody().getConsumedCount()).isEqualTo(10);
        assertThat(statusResp.getBody().getRemainingItems()).isEqualTo(0);
        assertThat(statusResp.getBody().getLogicalEmptySlots()).isEqualTo(5);
        assertThat(statusResp.getBody().getLogicalFullSlots()).isEqualTo(0);
        assertThat(statusResp.getBody().getRawEmptyPermits()).isEqualTo(5);
        assertThat(statusResp.getBody().getRawFullPermits()).isEqualTo(0);
        assertThat(statusResp.getBody().getInvariants().get("producedEqualsConsumedPlusRemaining")).isTrue();
        assertThat(statusResp.getBody().getInvariants().get("logicalSlotsEqualCapacity")).isTrue();

        // Stop when completed must return 400
        ResponseEntity<ApiResponse> stopWhenCompleted = restTemplate.postForEntity(
                getBaseUrl() + "/stop", null, ApiResponse.class);
        assertThat(stopWhenCompleted.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        // Reset after completed must succeed
        ResponseEntity<ApiResponse> resetResp = restTemplate.postForEntity(
                getBaseUrl() + "/reset", null, ApiResponse.class);
        assertThat(resetResp.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    @Order(12)
    public void testLogsEndpointReturnsRecords() {
        ResponseEntity<LogListResponse> response = restTemplate.getForEntity(
                getBaseUrl() + "/logs", LogListResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCount()).isGreaterThan(0);
    }

    @Test
    @Order(13)
    public void testConcurrentDuplicateStartRequests() throws InterruptedException {
        int threads = 10;
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        CountDownLatch startLatch = new CountDownLatch(1);
        CountDownLatch doneLatch = new CountDownLatch(threads);
        List<HttpStatus> statusCodes = Collections.synchronizedList(new ArrayList<>());

        for (int i = 0; i < threads; i++) {
            executor.submit(() -> {
                try {
                    startLatch.await();
                    StartSimulationRequest req = new StartSimulationRequest(5, 10);
                    ResponseEntity<ApiResponse> resp = restTemplate.postForEntity(
                            getBaseUrl() + "/start", req, ApiResponse.class);
                    statusCodes.add((HttpStatus) resp.getStatusCode());
                } catch (Exception ignored) {
                } finally {
                    doneLatch.countDown();
                }
            });
        }

        startLatch.countDown();
        doneLatch.await(5, TimeUnit.SECONDS);
        executor.shutdown();

        long successCount = statusCodes.stream().filter(s -> s == HttpStatus.OK).count();
        long conflictCount = statusCodes.stream().filter(s -> s == HttpStatus.CONFLICT).count();

        assertThat(successCount).isEqualTo(1);
        assertThat(conflictCount).isEqualTo(threads - 1);

        // Stop and clean up
        restTemplate.postForEntity(getBaseUrl() + "/stop", null, ApiResponse.class);
        Thread.sleep(1000);
        restTemplate.postForEntity(getBaseUrl() + "/reset", null, ApiResponse.class);
    }

    @Test
    @Order(14)
    public void testStaticDashboardServing() {
        ResponseEntity<String> response = restTemplate.getForEntity(
                "http://localhost:" + port + "/index.html", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody()).contains("Smart Production Simulator");
        assertThat(response.getBody()).contains("Bounded Buffer Visualizer");
        assertThat(response.getBody()).contains("OS Concepts Explorer");

        ResponseEntity<String> explorerCss = restTemplate.getForEntity(
                "http://localhost:" + port + "/css/explorer.css", String.class);
        assertThat(explorerCss.getStatusCode()).isEqualTo(HttpStatus.OK);

        ResponseEntity<String> explorerJs = restTemplate.getForEntity(
                "http://localhost:" + port + "/js/components/explorerView.js", String.class);
        assertThat(explorerJs.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(explorerJs.getBody()).contains("Producer–Consumer Problem");
    }
}
