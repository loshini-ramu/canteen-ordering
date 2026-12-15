package com.canteen.controller;

import com.canteen.model.CustomerOrder;
import com.canteen.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final OrderRepository orderRepository;

    public PaymentController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // DEMO ONLY: this endpoint simulates a successful online payment.
    // Replace with verified gateway callbacks before accepting real payments.
    @PostMapping("/demo/{orderId}")
    @Transactional
    public Map<String, Object> demoPayment(@PathVariable Long orderId) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if ("CASH".equals(order.getPaymentMethod())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cash orders cannot use online payment");
        }
        order.setPaymentStatus("PAID_DEMO");
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);
        return Map.of("message", "Demo payment successful", "orderId", orderId, "paymentStatus", order.getPaymentStatus());
    }

    @PostMapping("/cash/{orderId}")
    @Transactional
    public Map<String, Object> cashPayment(@PathVariable Long orderId) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!"CASH".equals(order.getPaymentMethod())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This order is not a cash order");
        }
        order.setPaymentStatus("PAY_AT_COUNTER");
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);
        return Map.of("message", "Cash payment selected", "orderId", orderId, "paymentStatus", order.getPaymentStatus());
    }
}
