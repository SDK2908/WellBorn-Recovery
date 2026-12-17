
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.User;
import com.wellborn.wellborn_recovery.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User login(String username, String password) {

        if (username == null || password == null) {
            return null;
        }

        User user = userRepository.findByUsername(username);

        if (user != null &&
                passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }

        return null;
    }

    public User saveUser(User user) {
        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        return userRepository.save(user);
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
}
