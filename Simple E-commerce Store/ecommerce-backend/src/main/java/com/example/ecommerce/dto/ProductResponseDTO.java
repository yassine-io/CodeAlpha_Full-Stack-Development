package com.example.ecommerce.dto;

// Pour affichage
public record ProductResponseDTO(
                Long id,
                String name,
                String description,
                double price,
                int stock,
                String imageUrl,
                String category,
                Long sellerId,
                String sellerName) {
}
