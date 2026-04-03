package com.library.app.repositories;

import com.library.app.models.BorrowRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {
    List<BorrowRecord> findByUserId(Long userId);
    List<BorrowRecord> findByUserIdAndStatus(Long userId, String status);

    @Query("SELECT b.category as category, COUNT(br) as count " +
           "FROM BorrowRecord br JOIN br.book b " +
           "GROUP BY b.category")
    List<Map<String, Object>> findCategoryPopularity();
}
