package com.canteen.controller;

import com.canteen.dto.CreateOrderRequest;
import com.canteen.model.*;
import com.canteen.repository.OrderRepository;
import com.canteen.repository.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderController(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @PostMapping
    @Transactional
    public CustomerOrder createOrder(@Valid @RequestBody CreateOrderRequest request) {
        String method = request.getPaymentMethod().trim().toUpperCase();
        if (!List.of("UPI", "CASH").contains(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment method must be UPI or CASH");
        }

        CustomerOrder order = new CustomerOrder();
        order.setCustomerName(request.getCustomerName().trim());
        order.setPaymentMethod(method);
        order.setPaymentStatus("CASH".equals(method) ? "PAY_AT_COUNTER" : "PENDING");
        order.setOrderStatus("PLACED");

        BigDecimal total = BigDecimal.ZERO;
        List<OrderLine> lines = new ArrayList<>();

        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productRepository.findById(item.getProductId())
                    .filter(Product::isActive)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Invalid or unavailable product ID: " + item.getProductId()));
            OrderLine line = new OrderLine(product.getId(), product.getName(), item.getQuantity(), product.getPrice());
            lines.add(line);
            total = total.add(line.getLineTotal());
        }

        order.setItems(lines);
        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    @GetMapping("/{id}")
    public CustomerOrder getOrder(@PathVariable Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }
}
