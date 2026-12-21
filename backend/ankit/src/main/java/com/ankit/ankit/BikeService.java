package com.ankit.ankit;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BikeService {

    private final BikeRepository bikeRepository;

    public BikeService(BikeRepository bikeRepository) {
        this.bikeRepository = bikeRepository;
    }

    @Transactional
    public BikeDto createBike(BikeDto bikeDto) {
        validateBike(bikeDto);

        Bike bike = BikeMapper.toEntity(bikeDto);
        bike.setId(null);
        bike.setBikeName(bikeDto.getBikeName().trim());
        bike.setBrand(bikeDto.getBrand().trim());
        bike.setModel(trimToNull(bikeDto.getModel()));
        bike.setColor(trimToNull(bikeDto.getColor()));
        bike.setBikeImage(trimToNull(bikeDto.getBikeImage()));
        return BikeMapper.toDto(bikeRepository.save(bike));
    }

    @Transactional(readOnly = true)
    public List<BikeDto> getAllBikes() {
        return BikeMapper.toDtoList(bikeRepository.findAll());
    }

    @Transactional(readOnly = true)
    public BikeDto getBikeById(Long id) {
        return BikeMapper.toDto(findBikeById(id));
    }

    @Transactional
    public BikeDto updateBike(Long id, BikeDto bikeDto) {
        validateBike(bikeDto);

        Bike existingBike = findBikeById(id);
        existingBike.setBikeName(bikeDto.getBikeName().trim());
        existingBike.setBrand(bikeDto.getBrand().trim());
        existingBike.setPrice(bikeDto.getPrice());
        existingBike.setModel(trimToNull(bikeDto.getModel()));
        existingBike.setColor(trimToNull(bikeDto.getColor()));
        existingBike.setBikeImage(trimToNull(bikeDto.getBikeImage()));

        return BikeMapper.toDto(bikeRepository.save(existingBike));
    }

    @Transactional
    public void deleteBike(Long id) {
        bikeRepository.delete(findBikeById(id));
    }

    private Bike findBikeById(Long id) {
        if (id == null || id < 1) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Bike not found with id: " + id);
        }

        return bikeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bike not found with id: " + id));
    }

    private void validateBike(BikeDto bikeDto) {
        if (bikeDto == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bike request body is required");
        }
        if (bikeDto.getBikeName() == null || bikeDto.getBikeName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bike name is required");
        }
        if (bikeDto.getBrand() == null || bikeDto.getBrand().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bike brand is required");
        }
        if (!Double.isFinite(bikeDto.getPrice()) || bikeDto.getPrice() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bike price must be greater than zero");
        }
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
