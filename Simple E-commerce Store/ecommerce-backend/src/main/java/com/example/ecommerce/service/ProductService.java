package com.example.ecommerce.service;

import com.example.ecommerce.dto.ProductRequestDTO;
import com.example.ecommerce.dto.ProductResponseDTO;
import com.example.ecommerce.mapper.ProductMapper;
import com.example.ecommerce.model.Product;
import com.example.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository repo;
    private final ProductMapper mapper;

    public ProductService(ProductRepository repo, ProductMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    public org.springframework.data.domain.Page<ProductResponseDTO> getAll(String category,
            org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.domain.Page<Product> productPage;
        if (category != null && !category.isEmpty()) {
            productPage = repo.findByCategory(category, pageable);
        } else {
            productPage = repo.findAll(pageable);
        }
        return productPage.map(mapper::toResponse);
    }

    public List<ProductResponseDTO> getBySellerId(Long sellerId) {
        return repo.findBySeller_Id(sellerId)
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    public ProductResponseDTO getById(Long id) {
        Product p = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));
        return mapper.toResponse(p);
    }

    public ProductResponseDTO create(ProductRequestDTO dto, com.example.ecommerce.model.User seller,
            org.springframework.web.multipart.MultipartFile image) {
        Product p = mapper.toEntity(dto);
        p.setSeller(seller);

        if (image != null && !image.isEmpty()) {
            String imageUrl = saveImage(image);
            p.setImageUrl(imageUrl);
        }

        Product saved = repo.save(p);
        return mapper.toResponse(saved);
    }

    private String saveImage(org.springframework.web.multipart.MultipartFile image) {
        try {
            java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads");
            if (!java.nio.file.Files.exists(uploadDir)) {
                java.nio.file.Files.createDirectories(uploadDir);
            }
            String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
            java.nio.file.Path filePath = uploadDir.resolve(fileName);
            java.nio.file.Files.copy(image.getInputStream(), filePath,
                    java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + fileName;
        } catch (java.io.IOException e) {
            throw new RuntimeException("Failed to store image file.", e);
        }
    }

    // (update)
    public ProductResponseDTO update(Long id, ProductRequestDTO dto) {
        Product p = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));
        mapper.updateEntity(p, dto);
        Product saved = repo.save(p);
        return mapper.toResponse(saved);
    }

    public void deleteMyProduct(Long id, com.example.ecommerce.model.User seller) {
        Product p = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));

        if (p.getSeller() == null || !p.getSeller().getId().equals(seller.getId())) {
            throw new SecurityException("You are not authorized to delete this product");
        }

        repo.delete(p);
    }
}
