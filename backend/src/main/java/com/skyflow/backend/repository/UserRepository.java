package com.skyflow.backend.repository;

import com.skyflow.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    
    // 🔍 Custom query method to look up users by their email during login execution
    Optional<User> findByEmail(String email);
}