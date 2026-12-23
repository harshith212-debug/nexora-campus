package com.edusphere;

import com.edusphere.service.CodeExecutionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("dev")
class EduSphereApplicationTests {

    @Autowired
    private CodeExecutionService codeExecutionService;

    @Test
    void contextLoads() {
        assertNotNull(codeExecutionService);
    }

    @Test
    void pythonSandboxExecutesAndReturnsOutput() {
        var res = codeExecutionService.execute(
                "python",
                List.of(new CodeExecutionService.CodeFile("main.py", "print(2 + 3)")),
                ""
        );
        assertEquals("SUCCESS", res.status());
        assertTrue(res.stdout().trim().equals("5"));
    }

    @Test
    void javaSandboxCompilesAndRuns() {
        String code = "public class Main { public static void main(String[] args) { System.out.println(\"Hello EduSphere\"); } }";
        var res = codeExecutionService.execute(
                "java",
                List.of(new CodeExecutionService.CodeFile("Main.java", code)),
                ""
        );
        assertEquals("SUCCESS", res.status());
        assertTrue(res.stdout().contains("Hello EduSphere"));
    }
}
