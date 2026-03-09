package com.example.ecommerce.repository;

import com.example.ecommerce.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    org.springframework.data.domain.Page<Product> findByCategory(String category,
            org.springframework.data.domain.Pageable pageable);

    java.util.List<Product> findBySeller_Id(Long sellerId);
}
