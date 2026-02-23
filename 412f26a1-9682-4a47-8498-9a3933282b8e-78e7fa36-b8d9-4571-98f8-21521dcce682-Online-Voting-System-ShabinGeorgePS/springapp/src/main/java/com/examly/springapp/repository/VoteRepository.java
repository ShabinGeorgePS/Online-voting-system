package com.examly.springapp.repository;

import com.examly.springapp.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface VoteRepository extends JpaRepository<Vote, Long> {
    List<Vote> findByOption_Poll_Id(Long pollId);
    
    @Query("SELECT COUNT(v) > 0 FROM Vote v WHERE v.option.poll.id = :pollId AND v.votedBy = :votedBy")
    boolean existsByOption_Poll_IdAndVotedBy(@Param("pollId") Long pollId, @Param("votedBy") String votedBy);
}