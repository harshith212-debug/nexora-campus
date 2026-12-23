package com.edusphere.service;

import org.springframework.stereotype.Service;

import java.sql.*;
import java.util.*;

@Service
public class SqlSandboxService {

    public record SqlResult(String status, List<String> columns, List<List<String>> rows, String message, long executionTimeMs) {}

    public SqlResult execute(String sql) {
        if (sql == null || sql.isBlank()) {
            return new SqlResult("ERROR", List.of(), List.of(), "No SQL query provided.", 0);
        }
        long start = System.currentTimeMillis();
        String dbUrl = "jdbc:h2:mem:sql_sandbox_" + UUID.randomUUID().toString().replace("-", "") + ";DB_CLOSE_DELAY=0";
        try (Connection conn = DriverManager.getConnection(dbUrl, "sa", "");
             Statement stmt = conn.createStatement()) {
            stmt.setQueryTimeout(5);
            seedSampleTables(stmt);

            String[] statements = sql.split(";");
            List<String> columns = new ArrayList<>();
            List<List<String>> rows = new ArrayList<>();
            int affected = 0;

            for (String raw : statements) {
                String q = raw.trim();
                if (q.isEmpty()) continue;
                boolean hasResultSet = stmt.execute(q);
                if (hasResultSet) {
                    columns.clear();
                    rows.clear();
                    try (ResultSet rs = stmt.getResultSet()) {
                        ResultSetMetaData meta = rs.getMetaData();
                        int colCount = meta.getColumnCount();
                        for (int c = 1; c <= colCount; c++) {
                            columns.add(meta.getColumnLabel(c));
                        }
                        int rowLimit = 0;
                        while (rs.next() && rowLimit < 200) {
                            List<String> row = new ArrayList<>();
                            for (int c = 1; c <= colCount; c++) {
                                Object val = rs.getObject(c);
                                row.add(val == null ? "NULL" : String.valueOf(val));
                            }
                            rows.add(row);
                            rowLimit++;
                        }
                    }
                } else {
                    affected += Math.max(0, stmt.getUpdateCount());
                }
            }
            long elapsed = System.currentTimeMillis() - start;
            String msg = columns.isEmpty()
                    ? "Query executed successfully (" + affected + " row(s) affected)."
                    : "Returned " + rows.size() + " row(s).";
            return new SqlResult("SUCCESS", columns, rows, msg, elapsed);
        } catch (SQLException e) {
            return new SqlResult("ERROR", List.of(), List.of(), e.getMessage(), System.currentTimeMillis() - start);
        }
    }

    private void seedSampleTables(Statement stmt) throws SQLException {
        stmt.execute("CREATE TABLE students (id INT PRIMARY KEY, name VARCHAR(100), branch VARCHAR(50), semester INT, cgpa DOUBLE)");
        stmt.execute("INSERT INTO students VALUES (1, 'Aarav Sharma', 'CSE', 4, 8.65), (2, 'Ananya Verma', 'ECE', 4, 8.92), (3, 'Rohan Das', 'CSE', 6, 8.15), (4, 'Meera Nair', 'IT', 4, 9.10)");
        stmt.execute("CREATE TABLE courses (code VARCHAR(20) PRIMARY KEY, title VARCHAR(100), credits INT)");
        stmt.execute("INSERT INTO courses VALUES ('CS401', 'Data Structures', 4), ('CS402', 'Operating Systems', 4), ('CS403', 'Database Systems', 3)");
        stmt.execute("CREATE TABLE enrollments (student_id INT, course_code VARCHAR(20), grade VARCHAR(5))");
        stmt.execute("INSERT INTO enrollments VALUES (1, 'CS401', 'A+'), (1, 'CS403', 'O'), (2, 'CS401', 'O'), (3, 'CS402', 'A')");
    }
}
