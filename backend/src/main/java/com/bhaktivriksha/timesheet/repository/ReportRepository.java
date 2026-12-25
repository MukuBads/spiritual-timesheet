package com.bhaktivriksha.timesheet.repository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public class ReportRepository {

    @PersistenceContext
    private EntityManager em;

    public record LeaderboardRow(UUID userId, String fullName, BigDecimal totalPoints, long entriesCount, long rank) {}
    public record WeeklySummaryRow(UUID userId, String fullName, LocalDate weekStart, BigDecimal weekPoints, BigDecimal prevWeekPoints, BigDecimal runningTotal) {}
    public record MissingMemberRow(UUID userId, String fullName, String email) {}

    @SuppressWarnings("unchecked")
    public List<LeaderboardRow> groupLeaderboard(UUID groupId, LocalDate from, LocalDate to) {
        String sql = """
            WITH member_totals AS (
                SELECT u.id AS user_id,
                       u.full_name,
                       COALESCE(SUM(e.total_points), 0) AS total_points,
                       COUNT(e.id) AS entries_count
                FROM users u
                LEFT JOIN sadhana_entries e
                  ON e.user_id = u.id AND e.entry_date BETWEEN :fromDate AND :toDate
                WHERE u.group_id = :groupId AND u.active = TRUE
                GROUP BY u.id, u.full_name
            )
            SELECT user_id,
                   full_name,
                   total_points,
                   entries_count,
                   RANK() OVER (ORDER BY total_points DESC) AS rnk
            FROM member_totals
            ORDER BY rnk, full_name
            """;
        List<Object[]> rows = em.createNativeQuery(sql)
                .setParameter("groupId", groupId)
                .setParameter("fromDate", from)
                .setParameter("toDate", to)
                .getResultList();
        return rows.stream().map(r -> new LeaderboardRow(
                (UUID) r[0], (String) r[1], (BigDecimal) r[2],
                ((Number) r[3]).longValue(), ((Number) r[4]).longValue()
        )).toList();
    }

    @SuppressWarnings("unchecked")
    public List<WeeklySummaryRow> groupWeeklySummary(UUID groupId, LocalDate from, LocalDate to) {
        String sql = """
            WITH weekly AS (
                SELECT u.id AS user_id,
                       u.full_name,
                       DATE_TRUNC('week', e.entry_date)::date AS week_start,
                       SUM(e.total_points) AS week_points
                FROM users u
                JOIN sadhana_entries e ON e.user_id = u.id
                WHERE u.group_id = :groupId
                  AND u.active = TRUE
                  AND e.entry_date BETWEEN :fromDate AND :toDate
                GROUP BY u.id, u.full_name, DATE_TRUNC('week', e.entry_date)::date
            )
            SELECT user_id,
                   full_name,
                   week_start,
                   week_points,
                   COALESCE(LAG(week_points) OVER (PARTITION BY user_id ORDER BY week_start), 0) AS prev_week_points,
                   SUM(week_points) OVER (PARTITION BY user_id ORDER BY week_start) AS running_total
            FROM weekly
            ORDER BY week_start DESC, week_points DESC
            """;
        List<Object[]> rows = em.createNativeQuery(sql)
                .setParameter("groupId", groupId)
                .setParameter("fromDate", from)
                .setParameter("toDate", to)
                .getResultList();
        return rows.stream().map(r -> new WeeklySummaryRow(
                (UUID) r[0], (String) r[1], ((java.sql.Date) r[2]).toLocalDate(),
                (BigDecimal) r[3], (BigDecimal) r[4], (BigDecimal) r[5]
        )).toList();
    }

    @SuppressWarnings("unchecked")
    public List<MissingMemberRow> missingMembersForDate(UUID groupId, LocalDate date) {
        String sql = """
            SELECT u.id, u.full_name, u.email
            FROM users u
            LEFT JOIN sadhana_entries e
              ON e.user_id = u.id AND e.entry_date = :targetDate
            WHERE u.group_id = :groupId
              AND u.active = TRUE
              AND e.id IS NULL
            ORDER BY u.full_name
            """;
        List<Object[]> rows = em.createNativeQuery(sql)
                .setParameter("groupId", groupId)
                .setParameter("targetDate", date)
                .getResultList();
        return rows.stream().map(r -> new MissingMemberRow(
                (UUID) r[0], (String) r[1], (String) r[2]
        )).toList();
    }
}
