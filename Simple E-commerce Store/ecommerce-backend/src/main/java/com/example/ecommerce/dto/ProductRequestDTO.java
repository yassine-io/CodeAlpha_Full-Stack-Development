package com.example.ecommerce.dto;


// Pour création / update
public record ProductRequestDTO(
        String name,
        double price,
        int stock,
        String description ,
        String imageUrl,
        String category
)
{}
