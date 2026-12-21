package com.ankit.ankit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class BikeServiceTests {

    @Mock
    private BikeRepository bikeRepository;

    @InjectMocks
    private BikeService bikeService;

    @Test
    void createsBikeAndReturnsGeneratedId() {
        when(bikeRepository.save(any(Bike.class))).thenAnswer(invocation -> {
            Bike bike = invocation.getArgument(0);
            assertNull(bike.getId());
            bike.setId(12L);
            return bike;
        });

        BikeDto created = bikeService.createBike(validBike());

        verify(bikeRepository).save(any(Bike.class));
        assertEquals(12L, created.getId());
        assertEquals("Pulsar NS200", created.getBikeName());
    }

    @Test
    void rejectsBikeWithoutName() {
        BikeDto bike = validBike();
        bike.setBikeName(" ");

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> bikeService.createBike(bike));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    @Test
    void returnsNotFoundForMissingBike() {
        when(bikeRepository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> bikeService.getBikeById(99L));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }

    private BikeDto validBike() {
        return BikeDto.builder()
                .bikeName("Pulsar NS200")
                .brand("Bajaj")
                .price(155000)
                .model("2025")
                .color("Black")
                .bikeImage("https://example.com/pulsar-ns200.jpg")
                .build();
    }
}
