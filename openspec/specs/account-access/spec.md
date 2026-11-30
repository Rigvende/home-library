# Account Access

## Purpose

Defines account registration and authentication behavior while protecting credentials and private account details.

## Requirements

### Requirement: Account registration (FR-001)

The system SHALL allow a visitor to register with a name, unique username, unique email, and password of at least 6 characters.

#### Scenario: Registering with valid account details

- **WHEN** a visitor submits a name, unused username, unused email, and password of at least 6 characters
- **THEN** the system creates the account and allows the reader to open a personal library

#### Scenario: Refusing duplicate or invalid registration details

- **WHEN** a visitor submits a duplicate username or email, or a password shorter than 6 characters
- **THEN** the system refuses registration and identifies the invalid or duplicate input

### Requirement: Account sign-in and sign-out (FR-002)

The system SHALL allow account holders to sign in and sign out and SHALL refuse invalid credentials without granting access.

#### Scenario: Signing in and out

- **WHEN** an account holder submits valid credentials and later signs out
- **THEN** the system grants access to the account while signed in and ends that authenticated access after sign-out

#### Scenario: Refusing invalid credentials

- **WHEN** a visitor submits an incorrect username or password
- **THEN** the system refuses access and displays understandable feedback

### Requirement: Protect private account information (FR-013)

The system SHALL exclude passwords, password hashes, and private account contact details from public collection and book information.

#### Scenario: Viewing public collection information

- **WHEN** an anonymous visitor opens a visible collection
- **THEN** the response does not disclose the owner's password, password hash, or private contact details
