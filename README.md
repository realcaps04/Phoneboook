# Phonebook Application

A modern, responsive Phonebook application built with HTML, CSS, and Vanilla JavaScript using the Fetch API.

## Features
- **View Contacts**: Display all contacts in a responsive grid.
- **Add Contact**: Create new contacts via a modal interface.
- **Edit Contact**: Update existing contact details.
- **Delete Contact**: Remove contacts with confirmation.
- **Search**: Real-time filtering by name, phone, or email.

## Setup & Running

This project uses `json-server` to mock a real backend API so that the Fetch API works correctly for creating, updating, and deleting data.

### Prerequisites
- Node.js installed on your computer.

### How to Run

1. Open a terminal in this project folder (`Assignment-JS-3`).
2. Run the mock server command:
   ```bash
   npx json-server --watch db.json
   ```
   *Note: If prompted to install `json-server`, press `y` and Enter.*

3. Open `index.html` in your browser (or use Live Server).
   - If you use VS Code Live Server, right-click `index.html` and select "Open with Live Server".

The application will connect to `http://localhost:3000/contacts` to manage your data.

## Project Structure
- `index.html`: Main application file.
- `css/style.css`: Custom styling with modern glassmorphism design.
- `js/script.js`: Application logic and Fetch API integration.
- `db.json`: Local database file for the mock server.
