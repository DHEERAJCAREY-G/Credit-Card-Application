package com.bank.creditcard.service;

import com.bank.creditcard.dto.CreditScoreResponseDTO;
import com.bank.creditcard.entity.CreditScore;
import com.bank.creditcard.entity.Customer;
import com.bank.creditcard.exception.CustomerNotFoundException;
import com.bank.creditcard.repository.CreditScoreRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CreditScoreServiceTest {

	@Mock
	private CreditScoreRepository creditScoreRepository;

	@InjectMocks
	private CreditScoreService creditScoreService;

	@ParameterizedTest(name = "salary={0}, cards={1} -> score={2}")
	@CsvSource({
			"0, 0, 50",
			"49999.99, 0, 50",
			"50000, 0, 150",
			"100000, 1, 150",
			"200000, 0, 150",
			"200000.01, 0, 500",
			"250000, 2, 300",
			"30000, 3, 300"
	})
	void calculateScore_shouldFollowExactPriorityRules(
			String salary,
			int existingCardCount,
			int expectedScore
	) {
		int actualScore = creditScoreService.calculateScore(new BigDecimal(salary), existingCardCount);
		assertEquals(expectedScore, actualScore);
	}

	@Test
	void getOrCalculateCreditScore_shouldReturnExistingScoreWithoutRecalculating() {
		UUID customerId = UUID.randomUUID();
		Customer customer = Customer.builder()
				.customerId(customerId)
				.annualSalary(new BigDecimal("250000"))
				.existingCardCount(0)
				.build();
		CreditScore storedScore = CreditScore.builder()
				.creditScoreId(UUID.randomUUID())
				.customer(customer)
				.score(150)
				.build();

		when(creditScoreRepository.findByCustomerCustomerId(customerId))
				.thenReturn(Optional.of(storedScore));

		CreditScore result = creditScoreService.getOrCalculateCreditScore(customer);

		assertEquals(150, result.getScore());
		verify(creditScoreRepository, never()).save(any(CreditScore.class));
	}

	@Test
	void getOrCalculateCreditScore_shouldSaveNewlyCalculatedScoreWhenAbsent() {
		UUID customerId = UUID.randomUUID();
		Customer customer = Customer.builder()
				.customerId(customerId)
				.annualSalary(new BigDecimal("250000"))
				.existingCardCount(1)
				.build();

		when(creditScoreRepository.findByCustomerCustomerId(customerId))
				.thenReturn(Optional.empty());
		when(creditScoreRepository.save(any(CreditScore.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		CreditScore result = creditScoreService.getOrCalculateCreditScore(customer);

		assertEquals(500, result.getScore());
		assertEquals(customer, result.getCustomer());
		verify(creditScoreRepository).save(any(CreditScore.class));
	}

	@Test
	void calculateScore_shouldThrowExceptionForNegativeSalary() {
		assertThrows(
				IllegalArgumentException.class,
				() -> creditScoreService.calculateScore(new BigDecimal("-0.01"), 0)
		);
	}

	@Test
	void calculateScore_shouldThrowExceptionForNegativeCardCount() {
		assertThrows(
				IllegalArgumentException.class,
				() -> creditScoreService.calculateScore(new BigDecimal("50000"), -1)
		);
	}

	@Test
	void getCreditScoreByCustomerId_shouldReturnDtoWhenFound() {
		UUID customerId = UUID.randomUUID();
		Instant now = Instant.now();
		CreditScore storedScore = CreditScore.builder()
				.creditScoreId(UUID.randomUUID())
				.score(300)
				.createdAt(now)
				.updatedAt(now)
				.build();

		when(creditScoreRepository.findByCustomerCustomerId(customerId))
				.thenReturn(Optional.of(storedScore));

		CreditScoreResponseDTO response = creditScoreService.getCreditScoreByCustomerId(customerId);

		assertEquals(customerId, response.getCustomerId());
		assertEquals(300, response.getCreditScore());
	}

	@Test
	void getCreditScoreByCustomerId_shouldThrowWhenMissing() {
		UUID customerId = UUID.randomUUID();
		when(creditScoreRepository.findByCustomerCustomerId(customerId))
				.thenReturn(Optional.empty());

		assertThrows(
				CustomerNotFoundException.class,
				() -> creditScoreService.getCreditScoreByCustomerId(customerId)
		);
	}
}
