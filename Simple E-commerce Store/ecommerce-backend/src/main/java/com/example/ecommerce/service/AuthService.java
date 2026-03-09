package com.example.ecommerce.service;

import com.example.ecommerce.config.JwtService;
import com.example.ecommerce.dto.AuthResponseDTO;
import com.example.ecommerce.dto.LoginRequestDTO;
import com.example.ecommerce.dto.RegisterRequestDTO;
import com.example.ecommerce.model.Role;
import com.example.ecommerce.model.User;
import com.example.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;


    //Register save en BD
// Register save en BD avec token JWT
    public AuthResponseDTO register(RegisterRequestDTO req) {
        if (userRepo.existsByEmail(req.email())) {
            throw new IllegalArgumentException("Email already used");
        }

        // Création de l'utilisateur
        User u = new User();
        u.setPrenom(req.prenom());
        u.setNom(req.nom());
        u.setEmail(req.email());
        u.setPassword(passwordEncoder.encode(req.password()));
        u.setRole(Role.USER);

        userRepo.save(u);

        // Génération du token JWT
        var jwtToken = jwtService.generateToken(u);

        //  Retourne directement le token dans le record
        return new AuthResponseDTO(jwtToken);
    }

    public AuthResponseDTO login(LoginRequestDTO req) {
        User u = userRepo.findByEmail(req.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!passwordEncoder.matches(req.password(), u.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        // ⚠️ token JWT demain/maintenant si tu veux. Pour l’instant OK.
        return new AuthResponseDTO("LOGIN_OK");
    }


    public AuthResponseDTO logiin(LoginRequestDTO req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        req.email(),
                        req.password()
                )

        );
        var user = userRepo.findByEmail(req.email()).orElseThrow();

        // Génération du token JWT
        var jwtToken = jwtService.generateToken(user);

        //  Retourne directement le token dans le record
        return new AuthResponseDTO(jwtToken);
    }










}
