package com.canteen.repository;

import com.canteen.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrueOrderByCategoryAscNameAsc();
    boolean existsByNameIgnoreCase(String name);
}
