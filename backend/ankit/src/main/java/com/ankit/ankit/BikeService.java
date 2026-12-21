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
        Bike bike = BikeMapper.toEntity(bikeDto);
        bike.setId(null);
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
        Bike existingBike = findBikeById(id);
        existingBike.setBikeName(bikeDto.getBikeName());
        existingBike.setBrand(bikeDto.getBrand());
        existingBike.setPrice(bikeDto.getPrice());
        existingBike.setModel(bikeDto.getModel());
        existingBike.setColor(bikeDto.getColor());
        existingBike.setBikeImage(bikeDto.getBikeImage());

        return BikeMapper.toDto(bikeRepository.save(existingBike));
    }

    @Transactional
    public void deleteBike(Long id) {
        bikeRepository.delete(findBikeById(id));
    }

    private Bike findBikeById(Long id) {
        return bikeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bike not found with id: " + id));
    }
}
