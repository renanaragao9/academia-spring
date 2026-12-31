package br.com.academia.backend.service.student;

import java.security.SecureRandom;
import java.util.stream.Collectors;

final class TemporaryPassword {

	private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

	private static final int LENGTH = 10;

	private static final SecureRandom RANDOM = new SecureRandom();

	private TemporaryPassword() {
	}

	static String generate() {
		return RANDOM.ints(LENGTH, 0, ALPHABET.length())
				.mapToObj(index -> String.valueOf(ALPHABET.charAt(index)))
				.collect(Collectors.joining());
	}
}
