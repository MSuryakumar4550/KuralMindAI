package com.kuralmindai.repository;

import com.kuralmindai.entity.Conversation;
import com.kuralmindai.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
    List<Conversation> findByUserOrderByCreatedAtDesc(User user);
    Optional<Conversation> findByIdAndUser(UUID id, User user);
}
