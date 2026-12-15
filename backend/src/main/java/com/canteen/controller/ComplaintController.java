package com.canteen.controller;

import com.canteen.model.Complaint;
import com.canteen.repository.ComplaintRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    private final ComplaintRepository complaintRepository;

    public ComplaintController(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Complaint createComplaint(@RequestBody Complaint complaint) {
        if (complaint.getName() == null || complaint.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name is required");
        }
        if (complaint.getMessage() == null || complaint.getMessage().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Complaint message is required");
        }
        if (complaint.getCategory() == null || complaint.getCategory().isBlank()) {
            complaint.setCategory("Other");
        }
        complaint.setName(complaint.getName().trim());
        complaint.setMessage(complaint.getMessage().trim());
        if (complaint.getEmail() != null && complaint.getEmail().isBlank()) complaint.setEmail(null);
        if (complaint.getOrderNumber() != null && complaint.getOrderNumber().isBlank()) complaint.setOrderNumber(null);
        return complaintRepository.save(complaint);
    }
}
