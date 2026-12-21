package com.ankit.ankit;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

public final class BikeMapper {

    private BikeMapper() {
    }

    public static BikeDto toDto(Bike bike) {
        Objects.requireNonNull(bike, "bike must not be null");

        return BikeDto.builder()
                .id(bike.getId())
                .bikeName(bike.getBikeName())
                .brand(bike.getBrand())
                .price(bike.getPrice())
                .model(bike.getModel())
                .color(bike.getColor())
                .bikeImage(bike.getBikeImage())
                .build();
    }

    public static Bike toEntity(BikeDto bikeDto) {
        Objects.requireNonNull(bikeDto, "bikeDto must not be null");

        return Bike.builder()
                .id(bikeDto.getId())
                .bikeName(bikeDto.getBikeName())
                .brand(bikeDto.getBrand())
                .price(bikeDto.getPrice())
                .model(bikeDto.getModel())
                .color(bikeDto.getColor())
                .bikeImage(bikeDto.getBikeImage())
                .build();
    }

    public static List<BikeDto> toDtoList(List<Bike> bikes) {
        Objects.requireNonNull(bikes, "bikes must not be null");

        return bikes.stream()
                .map(BikeMapper::toDto)
                .collect(Collectors.toList());
    }

    public static List<Bike> toEntityList(List<BikeDto> bikeDtos) {
        Objects.requireNonNull(bikeDtos, "bikeDtos must not be null");

        return bikeDtos.stream()
                .map(BikeMapper::toEntity)
                .collect(Collectors.toList());
    }
}
