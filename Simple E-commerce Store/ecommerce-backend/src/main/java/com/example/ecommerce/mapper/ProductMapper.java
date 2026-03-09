package com.example.ecommerce.mapper;

import com.example.ecommerce.dto.ProductRequestDTO;
import com.example.ecommerce.dto.ProductResponseDTO;
import com.example.ecommerce.model.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    // Entity -> ResponseDTO (pour retourner au frontend)
    public ProductResponseDTO toResponse(Product p) {
        Long sellerId = p.getSeller() != null ? p.getSeller().getId() : null;
        String sellerName = p.getSeller() != null ? p.getSeller().getPrenom() + " " + p.getSeller().getNom()
                : "Inconnu";

        return new ProductResponseDTO(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getPrice(),
                p.getStock(),
                p.getImageUrl(),
                p.getCategory(),
                sellerId,
                sellerName);
    }

    // RequestDTO -> Entity (pour créer un produit)
    public Product toEntity(ProductRequestDTO dto) {
        Product p = new Product();
        p.setName(dto.name());
        p.setDescription(dto.description());
        p.setPrice(dto.price());
        p.setStock(dto.stock());
        p.setImageUrl(dto.imageUrl());
        p.setCategory(dto.category());
        return p;
    }

    // RequestDTO -> Entity (pour modifier un produit existant)
    public void updateEntity(Product p, ProductRequestDTO dto) {
        p.setName(dto.name());
        p.setDescription(dto.description());
        p.setPrice(dto.price());
        p.setStock(dto.stock());
        p.setImageUrl(dto.imageUrl());
        p.setCategory(dto.category());
    }

}
