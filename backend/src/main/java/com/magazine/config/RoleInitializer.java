package com.magazine.config;

import com.magazine.model.Role;
import com.magazine.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class RoleInitializer implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Override
    public void run(String... args) throws Exception {
        if (roleRepository.count() == 0) {
            roleRepository.save(new Role(null, "ROLE_USER"));
            roleRepository.save(new Role(null, "ROLE_AUTHOR"));
            roleRepository.save(new Role(null, "ROLE_ADMIN"));
            System.out.println("Default roles added to database.");
        }
    }
}
