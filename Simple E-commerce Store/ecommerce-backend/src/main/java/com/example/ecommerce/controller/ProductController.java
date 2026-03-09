package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ProductRequestDTO;
import com.example.ecommerce.dto.ProductResponseDTO;
import com.example.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    // GET ALL (with Pagination and Category filter)
    @GetMapping
    public org.springframework.data.domain.Page<ProductResponseDTO> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        return service.getAll(category, pageable);
    }

    // GET MY PRODUCTS
    @GetMapping("/my-products")
    public List<ProductResponseDTO> getMyProducts(
            @org.springframework.security.core.annotation.AuthenticationPrincipal com.example.ecommerce.model.User seller) {
        return service.getBySellerId(seller.getId());
    }

    // DELETE MY PRODUCT
    @DeleteMapping("/{id}")
    public org.springframework.http.ResponseEntity<?> deleteMyProduct(
            @PathVariable Long id,
            @org.springframework.security.core.annotation.AuthenticationPrincipal com.example.ecommerce.model.User seller) {
        service.deleteMyProduct(id, seller);
        return org.springframework.http.ResponseEntity.ok().build();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ProductResponseDTO getProductById(@PathVariable Long id) {
        return service.getById(id);
    }

    // CREATE
    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductResponseDTO createProduct(
            @RequestPart("data") @Valid ProductRequestDTO request,
            @RequestPart(value = "image", required = false) org.springframework.web.multipart.MultipartFile image,
            @org.springframework.security.core.annotation.AuthenticationPrincipal com.example.ecommerce.model.User seller) {
        return service.create(request, seller, image);
    }

}
