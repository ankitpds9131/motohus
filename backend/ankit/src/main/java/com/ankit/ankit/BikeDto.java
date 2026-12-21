package com.ankit.ankit;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BikeDto {

    private Long id;
    private String bikeName;
    private String brand;
    private double price;
    private String model;
    private String color;
    private String bikeImage;
}
