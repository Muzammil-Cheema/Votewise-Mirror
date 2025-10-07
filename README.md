# 🗳️ VoteWise

Welcome to VoteWise! This project helps make voting information more accessible and user-friendly.

## 🚀 Getting Started

This guide will help you set up VoteWise on your local machine for development. The project consists of four main components that work together to deliver the complete experience.

## 📊 Preprocessor

The preprocessor handles data scraping and table generation to keep our voting information up-to-date.

**Requirements:** Python 3 and pip

**Setup:**

1. Navigate to the `preprocessor/` directory
2. Install dependencies: `pip install -r requirements.txt`
3. Create a `config.json` file with your postgres `user` and `password`
4. Run the `main.py` script to download EAVS database and populate the VoteWise database.
   - Optionally, you can pass `--recreate-db` into `main.py` to drop the database and rebuild it from scratch.

## 🗄️ Database

We use PostgreSQL to store all the data.

**Requirements:** PostgreSQL and pgAdmin4

**Setup:**

1. Open pgAdmin4
2. Create a new database named `VoteWise` on your server
3. You're all set! The preprocessor will handle the rest of the database setup

## ⚙️ Server

Our backend server is built with Spring Boot and provides the API for the client application.

**Requirements:** IntelliJ IDEA Ultimate and JDK 24

**Setup:**

1. Open IntelliJ IDEA and import the `./server` directory as a project
2. Configure your JDK to version 24 (we recommend Amazon Corretto 24)
3. Let Gradle rebuild the project dependencies
4. Hit the run button and your server will start up!

## 🌐 Client

The frontend provides a clean, intuitive interface for users to access voting information.

**Requirements:** Node.js and npm

**Setup:**

1. Open your terminal and navigate to the `client/` directory
2. Install all dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Open your browser and start exploring!

## 🚢 Production Deployment

When you're ready to deploy VoteWise to production, make sure to complete these important steps:

- Configure production CORS rules on the server
- Implement proper authentication between client and server
- Set up environment-specific configuration files
