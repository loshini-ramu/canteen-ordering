package com.canteen.config;

import com.canteen.model.Product;
import com.canteen.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedMenu(ProductRepository repository) {
        return args -> {
            add(repository, "Idli (2 pcs)", "Soft steamed idlis with chutney and sambar", "35.00", "Breakfast");
            add(repository, "Masala Dosa", "Crispy dosa with potato masala", "70.00", "Breakfast");
            add(repository, "Pongal", "Traditional ghee pongal with sambar and chutney", "55.00", "Breakfast");
            add(repository, "Poori Masala", "Fluffy pooris served with potato masala", "65.00", "Breakfast");
            add(repository, "Onion Uttapam", "Soft uttapam topped with onion and chillies", "65.00", "Breakfast");
            add(repository, "Veg Fried Rice", "Rice tossed with fresh vegetables", "110.00", "Lunch");
            add(repository, "Paneer Fried Rice", "Fried rice with spiced paneer", "130.00", "Lunch");
            add(repository, "Veg Meals", "South Indian meals with rice, sambar, rasam and sides", "120.00", "Lunch");
            add(repository, "Curd Rice", "Creamy curd rice with traditional tempering", "60.00", "Lunch");
            add(repository, "Lemon Rice", "Tangy lemon rice with peanuts", "65.00", "Lunch");
            add(repository, "Paneer Sandwich", "Grilled sandwich with paneer filling", "90.00", "Snacks");
            add(repository, "Veg Burger", "Crispy vegetable patty burger", "85.00", "Snacks");
            add(repository, "French Fries", "Golden crispy potato fries", "70.00", "Snacks");
            add(repository, "Samosa (2 pcs)", "Crispy pastry filled with spiced potato", "40.00", "Snacks");
            add(repository, "Veg Puff", "Flaky puff pastry with vegetable filling", "25.00", "Snacks");
            add(repository, "Coffee", "Fresh filter coffee", "25.00", "Beverages");
            add(repository, "Tea", "Hot Indian tea", "15.00", "Beverages");
            add(repository, "Fresh Lime Juice", "Refreshing lime juice", "40.00", "Beverages");
            add(repository, "Mango Juice", "Chilled mango juice", "50.00", "Beverages");
            add(repository, "Badam Milk", "Chilled almond flavoured milk", "45.00", "Beverages");
        };
    }

    private void add(ProductRepository repository, String name, String description, String price, String category) {
        if (!repository.existsByNameIgnoreCase(name)) {
            repository.save(new Product(name, description, new BigDecimal(price), category, ""));
        }
    }
}
