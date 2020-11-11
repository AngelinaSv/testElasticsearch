# Run
    docker-compose build && docker-compose up -d
# API
    - POST localhost:3000
        body: {
            string: String
        }
    - GET localhost:3000?limit=%your limit here%