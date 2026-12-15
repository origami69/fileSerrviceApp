Greetings if you are looking for slides I dont have any since I just perfer speaking in my video or demos
now welcome to my personal filesharing site
which i made in javascript using express js and node js for backend
and react and typescript on the front end
here are the requirements and setup

requirements:

https://nodejs.org/en/download

https://mkcert.org/

here is the setup for my .env:

DB_PASSWORD=

DATABASE=

PORT=

USER=

HOST=

SESSION_SECRET=

KEY='localhost+2-key.pem'

CERT='localhost+2.pem'

FILE_FOLDER=F:/fileStorage/files

IMAGE_FOLDER=F:/fileStorage/images

The Env is important since I use these variables to run my program, connect to database, and setup https

USE my schema for the database but I dont reccommend using my seed data since I use the F drive and contains data that wont be compatible with you and might crash your setup but feel free to look at seed.sql to know what to expect.

Update the variables with your database setup variables that you made using my schema
ON my setup I used the admin postgres as my user

IMPORTANT: currently the only way to generate a admin is by adding the user from pgadmin query tool or psql

INSERT INTO users (username, passwords, classname) values('origami69', '$2a$12$PISL9y1qTYRc1luHDfkPuOAs8eO/FhUbgPSkkL/RawUhXelBB19Pm', 'admin')

here is an example one you can copy and paste above:

the password is: meowUser69!

and the username is: origami69

then set session key to whatever you want for now just make it pretty long

then set FILE_FOLDER and IMAGE_FOLDER to the folders you want the files and images to be stored for my applications
storage

you will also have to create a certificate yourself since I used self signed certificates using mkcert
here is an article on how to do that:

https://dev.to/\_d7eb1c1703182e3ce1782/how-to-set-up-a-local-https-development-environment-in-2025-mkcert-guide-1h8c

then you set file names within the back-end folder into KEY and CERT

also if you want other devices to also have access then find the file:

C:\\Users<YourUsername>\\AppData\\Local\\mkcert\\

or use in command line

mkcert -CAROOT

and share this file: rootCA.pem

never share your key with anyone else!

then once you are done sharing to your other computer:

press win + r.
enter: certmgr.msc
go to trusted root certification authorities and right click certificates
press all tasks then import.
browse to your downloaded pem file and change file filter to all files
select place all certificates in the following store and choose trusted root certification authorities.
click trust

for now I only know how to do this for windows for now.

then once you have all the ENV variables setup just run this in backend:

cd back-end
npm install
node index.js

then once its running you can find the site at:

https://YOUR_SERVER_IP

server ip can be whatever you made in pem file setup in the blog I linked

FRONT END SETUP:

You dont really need to do this part but if you want to make changes then do this before hand:

cd front-end

npm install

npm run build

npm run dev

thats all you need to do.

video:

https://drive.google.com/drive/u/1/folders/1QiwIt4GusNw6FUB9vNYVumeUcA-qxBuG
