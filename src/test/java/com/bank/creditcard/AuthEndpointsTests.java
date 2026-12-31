package com.bank.creditcard;

import com.bank.creditcard.config.AuthenticationConfig;
import com.bank.creditcard.config.PasswordConfig;
import com.bank.creditcard.config.SecurityConfig;
import com.bank.creditcard.controller.AuthController;
import com.bank.creditcard.controller.CsrfController;
import com.bank.creditcard.entity.User;
import com.bank.creditcard.enums.SecurityQuestion;
import com.bank.creditcard.exception.GlobalExceptionHandler;
import com.bank.creditcard.repository.UserRepository;
import com.bank.creditcard.security.CustomUserDetailsService;
import com.bank.creditcard.service.CurrentUserService;
import com.bank.creditcard.service.LoginService;
import com.bank.creditcard.service.LogoutService;
import com.bank.creditcard.service.PasswordRecoveryService;
import com.bank.creditcard.service.RegistrationService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.lang.reflect.Proxy;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AuthController.class, CsrfController.class})
@Import({
    SecurityConfig.class,
    AuthenticationConfig.class,
    PasswordConfig.class,
    GlobalExceptionHandler.class,
    CustomUserDetailsService.class,
    RegistrationService.class,
    LoginService.class,
    CurrentUserService.class,
    LogoutService.class,
    PasswordRecoveryService.class,
    AuthEndpointsTests.InMemoryUserRepositoryConfig.class
})
class AuthEndpointsTests {

    @TestConfiguration
    static class InMemoryUserRepositoryConfig {

        static final Map<String, User> USERS = new ConcurrentHashMap<>();
        static final AtomicLong ID_SEQ = new AtomicLong(1);

        @Bean
        UserRepository userRepository() {
            return (UserRepository) Proxy.newProxyInstance(
                    UserRepository.class.getClassLoader(),
                    new Class<?>[]{UserRepository.class},
                    (proxy, method, args) -> switch (method.getName()) {
                        case "existsByEmail" -> USERS.containsKey(args[0]);
                        case "findByEmail" -> Optional.ofNullable(USERS.get(args[0]));
                        case "save", "saveAndFlush" -> {
                            User user = (User) args[0];
                            if (user.getId() == null) {
                                ReflectionTestUtils.setField(
                                        user, "id", ID_SEQ.getAndIncrement());
                            }
                            USERS.put(user.getEmail(), user);
                            yield user;
                        }
                        case "hashCode" -> System.identityHashCode(proxy);
                        case "equals" -> proxy == args[0];
                        case "toString" -> "InMemoryUserRepository";
                        default -> throw new UnsupportedOperationException(
                                "Unexpected UserRepository method: " + method.getName());
                    }
            );
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        InMemoryUserRepositoryConfig.USERS.clear();
        InMemoryUserRepositoryConfig.ID_SEQ.set(1);

        User user = new User(
                "Alice Customer",
                "alice@example.com",
                passwordEncoder.encode("StrongPass1234!"),
                Map.of(
                    SecurityQuestion.FIRST_PET, passwordEncoder.encode("fluffy"),
                    SecurityQuestion.FAVORITE_BOOK, passwordEncoder.encode("dune")
                )
        );
        userRepository.saveAndFlush(user);
    }

    private String fetchCsrfToken(MockHttpSession session) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf").session(session))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(csrfResult.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    private MockHttpSession loginAsTestUser() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/login")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "alice@example.com",
                                  "password": "StrongPass1234!"
                                }
                                """))
                .andExpect(status().isOk());

        return session;
    }

    @Test
    void meRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void meReturnsAuthenticatedCustomerDetails() throws Exception {
        MockHttpSession session = loginAsTestUser();

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.fullName").value("Alice Customer"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.securityAnswers").doesNotExist());
    }

    @Test
    void logoutRequiresAuthentication() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/logout")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutRequiresCsrfToken() throws Exception {
        MockHttpSession session = loginAsTestUser();

        mockMvc.perform(post("/api/auth/logout").session(session))
                .andExpect(status().isForbidden());
    }

    @Test
    void logoutInvalidatesSessionAndClearsCookie() throws Exception {
        MockHttpSession session = loginAsTestUser();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/logout")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Logout successful"))
                .andExpect(cookie().maxAge("JSESSIONID", 0));

        assertTrue(session.isInvalid());

        MockHttpSession invalidatedRef = new MockHttpSession();
        mockMvc.perform(get("/api/auth/me").session(invalidatedRef))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void forgotPasswordReturnsSecurityQuestionsForValidEmail() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "ALICE@EXAMPLE.COM"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Security questions retrieved"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.securityQuestions[0]").value("FIRST_PET"))
                .andExpect(jsonPath("$.securityQuestions[1]").value("FAVORITE_BOOK"))
                .andExpect(jsonPath("$.securityQuestions.length()").value(2));
    }

    @Test
    void forgotPasswordReturnsNotFoundForUnknownEmail() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "unknown@example.com"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("No account found with the provided email"));
    }

    @Test
    void forgotPasswordValidatesEmailAndCsrf() throws Exception {
        MockHttpSession session = new MockHttpSession();
        String csrfToken = fetchCsrfToken(session);

        mockMvc.perform(post("/api/auth/forgot-password")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "alice@example.com"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/auth/forgot-password")
                        .session(session)
                        .header("X-CSRF-TOKEN", csrfToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "not-an-email"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}
