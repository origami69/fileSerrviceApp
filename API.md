if any of these fails i will usually just send 404 for the memes, 400 for improper use, 403 for user error and some text, and error 500 for server error. if succcess I usually just redirect the user or code 200 or send whatever data is needed depending on the endpoint. Also there is no UPDATE CRUD part for my code if you are skimming through this file looking for it.

GET /Login

this Will serve the Login Page

GET /SignUp

this will return the signup page

GET /serveMe

This api will serve the data needed to make each block on my site, the data includes: blog.theid, user.theid, blogs title, little description, the image path, date blog was made in. The api works by first detecting if the user has a session and if they dont then we only serve the blog_post with 'view' visibility on the database. If the user has a user session then we will serve blog_post with the view,user,personal visibility settings but we only give the personal blog_post data if the request.session.user.id is equal to the blogmaker since only people who created personal blog_post should see it.

GET /bruh/:tag

this will serve the actual Blog title, body text, date, filepath which contains the actual link to the file to start the download. for this api I first detected if the user had a user session if they didnt then I only gave them the details for files with the 'view' visibility setting else error 400, if user had a session the I only gave details where visibility is view and user and then i also use the user session ID when file class is PERSONAL mode since only the poster of this file can view it so we match the BLOG maker field to the session.user.id to confirm it otherwise error 400


POST /specialCode

this api will get and probably create a new special code but of course i first check if they have a session then check if the users session.id is an admin if it is then we continue and first we check if we have a valid special code by checking if there is any unused and non expired codes first in special code table and if we do then we return special code as a json and if we dont then we use node js crypto library to generate a special code and add it to the special codes table and this ensures we dont have too many special codes in use now and we will return the special code as a json.

POST /logout

this will remove the users current session

DELETE /removeBlog/:blogId

This will remove a blog post and its files, first the api will check if the user has a user session since only users to the app can make and delete. then we start a query BEGIN since this part dangerous and rollback for any errors in the process. We will get the blog_post via the parameter contining the blogpost id, then using that we are able to get blogmaker which we will use it to compare to our request.session.user.id and if they match we will then delete the blogpost and its accosciated files since files are connected via blog_post id which makes it easy to delete them.

GET /download/:filename

unlike for the GET for image we do have some security for this part and for this part we give the user the file they want based on the filename. The api first checks if the user has a user session and if they dont then after we get the file info from files we look for the blogpost connected to the file and check if the visibility is 'view' then we can send the file and if not then we return a 400 status. If user does have a session then we do the same process but if the visibility is view or user then we send the file for download but if the visibility is personal then we compare the blogmaker field to the request.sessions.user.id to see if the owners match and if they do then let download go through else 400 status.

GET /kool/:imageName

this will return the images for each blog square, this has no security features yet so it is pretty much public for now so dont post any sensitive pictures.

GET /{*splat}

this is a catch all that handles serving pages for page navigation for example: /blog/15

POST /signIn

This api also uses express validation on to see if its a string and matches and the password and username patterns in my regex which only allows numbers, letters, and some special codes like *&^%$#@! and check for proper lengths for username 4-20 and password 8-20. Then we will look for the user in the users table and return thier id and hashed password and if it exists we continue and use bcryptjs to match the passwprd and if we succeed then we create a new user session with that users ID and username

POST /signUp

This will create and account for the user based on four things, Username, Password, PasswordConfirm, and SpecialCode
The only way to make an account is to get a special code from an admin. This api also uses express validation 
on to see if its a string and matches and the password and username patterns in my regex which only allows numbers, letters, and some special codes like *&^%$#@! and check for proper lengths for username 4-20 and password 8-20.  Then once we get past that stage we the api will check if passwords match then we check if the username already exists since usernames are unique, and then we finally check the special code if its already used or expired. then once we can confirm all these steps we use bcryptjs at strength 12 which also does salting for me to create a hashed and salted password which will be stored into users table with username, passwords, classname = user and we also return the ID of that user so we can create a user session so we can remmeber this user with the users ID and name to use for authentications which is managed by PG-SIMPLE not by me.

POST /sendMessage

this one is responsible for the  actual creation of blogs and contains details like title, description, body text, visibility, image file, and the actual file for download. we also use a middleware to check if the user is an actual user by seeing if they have a user session and this helps us avoid a costly download into the server. But if the user is a server then multer will first handle the images and file (for now only one file is supported) with a limit of 2 GB, then once were done with that we do some validations since we have a mininum text count and if we fail we uninstall the files and return a 400 status also we check the image type for png since that looks best for my blog styled site. Then we do a Query Begin/Rollback since file creation and deletion are dangerous parts of my code and we must handle errors more seriously at these parts since we try to catch any error and rollback and remove files the send status code 500 and this helps save file space. Then we insert onto our database. blog_post table all the data like title, description, body text, visibility and the imagepath and return the blog_post id then if no errors we will insert into our database files table the filename, filepath, and the ID we returned from the previous blog_post insertion which will now finish the connection between blog_post and files. Then we commit if we get no problem and do a redirect to '/' our main page
