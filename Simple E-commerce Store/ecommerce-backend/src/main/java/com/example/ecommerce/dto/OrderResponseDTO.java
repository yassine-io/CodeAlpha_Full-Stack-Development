package com.example.ecommerce.dto;

import com.example.ecommerce.model.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponseDTO(
        Long id,
        Long userId,
        LocalDateTime orderDate,
        BigDecimal totalAmount,
        OrderStatus status,
        List<OrderItemResponseDTO> items
) {}
