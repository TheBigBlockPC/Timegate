# setup:

in `./frontend` run
```
npm install
npm run build
```

in `./server` run
```
npm install
mkdir -p certs

openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout certs/key.pem \
  -out certs/cert.pem \
  -subj "/CN=localhost" \
```

**set a default password**  
in `.env` set the default password
```
DEFAULT_PASSWORD="your password"
```

# database setup
install mariadb, create a user and a database, set the database related values in `.env`:
```
DB_HOST="<your db ip host adress>"
DB_USER="<your db user>"
DB_PASSWORD="<password of the user>"
DB_DATABASE="<the database you created>"
```

# run server
in `./server` run
```
npm start
```
