const helmet = require('helmet');
const compression = require('compression');
const express = require("express");
const https = require('https');
const path = require('path');
const session = require('express-session');
const { body, validationResult }= require('express-validator')
const app = express();
const bcrypt = require('bcryptjs');
const multer  = require('multer');
const connectPgSimple =  require('connect-pg-simple');
const pg = require('pg');
const { fileTypeFromFile } = require('file-type');
const crypto = require('node:crypto');
// this feature will be added later
//const { rateLimit } = require('express-rate-limit');
const fs = require('fs');
const { Pool } = pg;
const regexPassword = /^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])[A-Za-z0-9!@#$%^&*()_+\-=[\]'"\\|,./?`~]{8,20}$/;
const regexUsername = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]'"\\|,./?`~]{4,20}$/;
//I love to use 404 since I love gfl
require('dotenv').config();
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({
  extended: true,
      limit: '2mb'
}));
app.use(helmet());
app.use(compression()); 
const pool = new Pool({
    user: process.env.USER,
    host: process.env.HOST,
    database: process.env.DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.PORT
});

pool.on('connect', () => {
    console.log('Connected to PostgreSQL');
});

pool.on('error', (err) => {
    console.error('PostgreSQL connection error:', err);
});

const PgStore = connectPgSimple(session);
app.use(session({
    store: new PgStore({
        pool: pool,
        tableName: 'session',
        createTableIfMissing: true,
        ttl: 86400
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 86400000,
        httpOnly: true,
        secure: true,
        sameSite: 'lax'
    }
}));

const imageFileStore = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'blogImage') {
      cb(null, process.env.IMAGE_FOLDER);
    } else if (file.fieldname === 'fileDownload') {
      cb(null, process.env.FILE_FOLDER);
    } else {
      cb(new Error('Unexpected file field'));
    }
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, crypto.randomUUID() + extension);
  }
});

const uploadBoth = multer({
  storage: imageFileStore,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'blogImage' && !file.originalname.match(/\.png$/i)) {
      return cb(new Error('please put a png'));
    }
    const { blogName, blogDescrip, blogText, visibility } = req.body;
    if (
      !blogName || blogName.length < 5 || blogName.length > 50 ||
      !blogDescrip || blogDescrip.length < 10 || blogDescrip.length > 250 ||
      !blogText || blogText.length < 10 || blogText.length > 500 ||
      !['view', 'users', 'personal'].includes(visibility)
    ) {
      return cb(new Error('Invalid blog information'));
    }
    cb(null, true);
  },

  limits: {
    fileSize: 2 * 1024 * 1024 * 1024
  }
}).fields([
  { name: 'blogImage', maxCount: 1 },
  { name: 'fileDownload', maxCount: 1 }
]);

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).send('Please log in first');
  }
  next();
}
function redirectIfLoggedIn(req, res, next) {
  if (req.session.user) {
    return res.redirect('/');
  }

  next();
}
app.get('/Login', redirectIfLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/SignUp', redirectIfLoggedIn, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/serveMe', async function(req,res) {
  try{
  if(req.session.user){
       const pRes1= await pool.query('select theid, blogmaker, blogname, description, imagepath, madein from blog_post where (blog_post.visibility IN ($1, $2 ) or (blog_post.visibility = $3 and blog_post.blogmaker = $4))',
        ['view', 'users', 'personal', req.session.user.id]
      )
       const file1 = pRes1.rows
          const blogs = file1.map(blog => ({
          id: blog.theid,
          userid: blog.blogmaker,
          blogtitle: blog.blogname,
          descrip: blog.description,
          imagepath: `/kool/${path.basename(blog.imagepath)}`,
          datein: blog.madein
         }));
         return res.json(blogs);
  }else{
      const pRes= await pool.query('select theid, blogmaker, blogname, description, imagepath, madein from blog_post where blog_post.visibility = $1',
        ['view']
      )
      const file = pRes.rows
      const blogs = file.map(blog => ({
          id: blog.theid,
          userid: blog.blogmaker,
          blogtitle: blog.blogname,
          descrip: blog.description,
          imagepath: `/kool/${path.basename(blog.imagepath)}`,
          datein: blog.madein
         }));
         return res.json(blogs);
  }
}catch {
  return res.status(500);
} 
})
//the link goes to the blogs full mode
app.get('/bruh/:tag', async function(req,res) {
  if(req.session.user){
   const pRes1= await pool.query('select theid, blogname, bodytext, madein from blog_post where (blog_post.visibility IN ($1, $2) and blog_post.theid = $3)',
        ['view', 'users', req.params.tag]
      )
      const thePick = pRes1.rows[0]
      if(thePick){
        const pRes3 = await pool.query('select * from files where (files.theblog = $1)',
        [req.params.tag]
        )
        const getThem = pRes3.rows[0]
        res.send({
          blogtitle:  thePick.blogname,
          bodyText: thePick.bodytext,
          datein: thePick.madein,
          filer: getThem.filename,
          fileid: getThem.theid
        })
      }else{
        const pRes2= await pool.query('select theid, blogname, bodytext, madein from blog_post where (blog_post.visibility = $1 and blog_post.theid = $2 and blog_post.blogmaker = $3)',
        ['personal', req.params.tag, req.session.user.id]
      )
      const thePick2 = pRes2.rows[0]
        if(thePick2){
            const pRes3= await pool.query('select theid, filename from files where (files.theblog = $1)',
        [req.params.tag]
        )
        const getThem = pRes3.rows[0]
        res.send({
          blogtitle:  thePick2.blogname,
          bodyText: thePick2.bodytext,
          datein: thePick2.madein,
          filer: getThem.filename,
          fileid: getThem.theid
        })
        }else{
          return res.status(400).send('no such input or invalid permissions');
        }
      }
  }else{
    const pRes1= await pool.query('select theid, blogname, bodytext, madein from blog_post where (blog_post.visibility = $1 and blog_post.theid = $2)',
        ['view', req.params.tag]
      )
      const thePick = pRes1.rows[0]
      if(thePick){
        const pRes2= await pool.query('select * from files where (files.theblog = $1)',
        [req.params.tag])
      const getThem = pRes2.rows[0]
       res.send({
          blogtitle:  thePick.blogname,
          bodyText: thePick.bodytext,
          datein: thePick.madein,
          filer: getThem.filename,
          fileid: getThem.theid
        })
      }else{
        return res.status(400).send('invalid permissions');
      }
  }
})
app.post('/specialCode', async function (req, res) {
  try{
  if(req.session.user){
     const pRes1= await pool.query('select username, classname from users where (theid = $1 and classname = $2)',[req.session.user.id, 'admin'])
     const thePick = pRes1.rows[0]
     if(thePick){
      const pRes2= await pool.query(
        `select starts, expires, isused, thecode from special_code 
        where isused = false
        and starts <= NOW()
        and expires > NOW()`)
        if(pRes2.rows[0]){
          return res.json({theCode:pRes2.rows[0].thecode})
        }else{
        const specialCode = crypto.randomBytes(16).toString('base64url');
        await pool.query(`insert into special_code (thecode) values ($1)`,[specialCode])
        return res.json({theCode: specialCode})
        }
     }
  }
  return res.status(400).send('only admin can do this');
}catch(err){
  res.sendStatus(500)
}
});
app.post('/logout', function (req, res) {
  req.session.destroy((err) => {
    if (err) {
      return res.sendStatus(500);
    }
    res.clearCookie('connect.sid');
    return res.redirect('/');;
    });
})
// removes a post
app.delete('/removeBlog/:blogId', async function (req, res) {
  let client;
  let thePick2;
  let thePick;
  try{
    if(req.session.user){ 
      client = await pool.connect();
      await client.query('BEGIN');
      const blogId = req.params.blogId;
      const pRes = await client.query('select * from blog_post where theid = $1 FOR UPDATE',[blogId])
       thePick = pRes.rows[0]
       if(!thePick){
        await client.query('ROLLBACK');
        return res.sendStatus(403);
       }
       if(thePick.blogmaker !== req.session.user.id){
        await client.query('ROLLBACK');
        return res.sendStatus(403);
       }
      const pRes2 = await client.query('select * from files where theblog = $1 FOR UPDATE',[thePick.theid])
      thePick2 = pRes2.rows[0]
      if(!thePick2){
        await client.query('ROLLBACK');
        return res.sendStatus(403);
      }
      await client.query('delete from files where (theblog = $1)',[thePick.theid])
      await client.query('delete from blog_post where (theid = $1)',[thePick.theid])
      await client.query('COMMIT');
    } else {
      return res.sendStatus(403);
    }
  }catch(err){
    if (client) {
     try {
         await client.query('ROLLBACK');
     } catch (rollbackErr) {
        return res.sendStatus(500);
      }
    }
    return res.sendStatus(500);
  }finally{
    if(client){
      client.release();
    }
  }
if (thePick?.imagepath) {
    await fs.promises.unlink(thePick.imagepath).catch(console.error);
}

if (thePick2?.filepath) {
    await fs.promises.unlink(thePick2.filepath).catch(console.error);
}
return res.sendStatus(204);
});
// need to secure these files at some time since anyone can access if they know the name
app.get('/download/:filename', async function (req, res) {
  const filenamer = path.basename(req.params.filename)
  const pRes = await pool.query('select theblog from files where filename = $1',[filenamer])
  const thePick = pRes.rows[0]
  if(!thePick){
    return res.sendStatus(400);
  }
  const pRes2 = await pool.query('select visibility, blogmaker from blog_post where theid = $1',[thePick.theblog])
  const thePick2 = pRes2.rows[0]
  if(!thePick2){
    return res.sendStatus(400);
  }
  if(req.session.user){
    if(thePick2.visibility === "personal" && thePick2.blogmaker !== req.session.user.id){
      return res.sendStatus(400);
    }
    res.download(path.join(process.env.FILE_FOLDER, `${filenamer}`));
  }else{
    if(thePick2.visibility !== "view"){
      return res.sendStatus(400);
    }
    res.download(path.join(process.env.FILE_FOLDER, `${filenamer}`));
  }
});
//image get
app.get('/kool/:imageName', function (req, res) {
  res.sendFile(path.join(process.env.IMAGE_FOLDER, path.basename(req.params.imageName)));
});
app.use(express.static(path.join(__dirname, 'public')));
app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/signIn', [body('use').isString().bail().matches(regexUsername), body('pass').isString().bail().matches(regexPassword)], async function(req, res){
try{
const checkMyShit = validationResult(req);
if(!checkMyShit.isEmpty()){
  return res.status(400).send('invalid input');
}
const pRes= await pool.query('select * from users where username = $1', [req.body.use])
const file = pRes.rows[0]
if(file) {
  const pass= await bcrypt.compare(req.body.pass, file.passwords)
  if(pass){
    req.session.regenerate( (err) => {
      if(err){
        return res.sendStatus(500);
      }
      req.session.user = {
      id:     file.theid,
      name:   file.username
    }
    req.session.save( (err) =>{
        if(err){
           return res.sendStatus(500);
        }else{
          res.redirect('/')
        }
    })
    
    })
  }else{
    return res.status(401).send('Invalid username or password');
  }
}else{
  return res.status(401).send('user not found');
}
}catch(err){
  res.sendStatus(500)
}
})
app.post('/signUp', [body('use').isString().bail().matches(regexUsername), body('pass').isString().bail().matches(regexPassword), body('confirmPass').isString().bail().matches(regexPassword), body('specialCode').isString().bail()], async function(req, res){
let client;
try{
const checkMyShit = validationResult(req);
if(!checkMyShit.isEmpty()){
  return res.status(400).send('invalid input');
}
if(req.body.pass !== req.body.confirmPass){
  return res.status(400).send("password not matching");
}
client = await pool.connect();
await client.query('BEGIN');
const getCode = await client.query(` 
    update special_code
    set isused = true
    where thecode = $1
    and isused = false
    and starts <= NOW()
    and expires > NOW()
    returning *`, [req.body.specialCode]);
const checkCode = getCode.rows[0]
if(!checkCode){
  await client.query('ROLLBACK');
  return res.status(400).send("No such code!");
}
  const hashedPassword = await bcrypt.hash(req.body.pass, 12);
  const pRes2= await client.query('insert into users (username, passwords) values ($1, $2) RETURNING theid', [req.body.use, hashedPassword])
  const file2 = pRes2.rows[0]
  await client.query('COMMIT');
    req.session.regenerate( async (err) => {
      if(err){
        return res.sendStatus(500);
      }
      req.session.user = {
      id:     file2.theid,
      name:   req.body.use
    }
    req.session.save( (err) =>{
        if(err){
           return res.sendStatus(500);
        }else{
          res.redirect('/')
        }
    })
    
    })
}catch(err){
  if(client){
    await client.query('ROLLBACK');
  }
  res.sendStatus(500)
} finally{
  if(client){
    client.release();
  }
}
})

app.post("/sendMessage",
  requireAuth,
  uploadBoth,
  [
    body('blogText').isLength({ min: 10, max: 500 }),
    body('blogDescrip').isLength({ min: 10, max: 250 }),
    body('blogName').isLength({ min: 5, max: 50 }),
    body('visibility').isIn(['view', 'users', 'personal'])
  ], 
  async function(req, res) {
  const theimage = req.files.blogImage?.[0]?.path;
  const downloadpath = req.files.fileDownload?.[0]?.path;
  const thefilename = req.files.fileDownload?.[0]?.filename;
  const checkMyShit = validationResult(req);
  if(!checkMyShit.isEmpty() || !theimage || !downloadpath){
    if (theimage) {
      await fs.promises.unlink(theimage).catch(console.error);
    }
    if (downloadpath) {
      await fs.promises.unlink(downloadpath).catch(console.error);
    }
      return res.status(400).send('invalid input');
  }
  const checkType = await fileTypeFromFile(theimage);
  if(checkType?.mime !== 'image/png'){
    await fs.promises.unlink(theimage).catch(console.error);
    await fs.promises.unlink(downloadpath).catch(console.error);
    return res.status(400).send('invalid image');
  }
  const client = await pool.connect();
  try {
      await client.query('BEGIN');
      const GetTheId = await client.query(`INSERT INTO blog_post (blogmaker, blogname,description,bodytext,imagepath,visibility) values ($1, $2, $3, $4, $5, $6) RETURNING theid`, 
        [req.session.user.id, req.body.blogName,req.body.blogDescrip,req.body.blogText, theimage,req.body.visibility ]
      )
      const processTheId = GetTheId.rows[0]
      await client.query(`INSERT INTO files (theblog, filename, filepath) values ($1, $2, $3)`, 
        [processTheId.theid, thefilename ,downloadpath]
      )
      await client.query('COMMIT');
      res.redirect('/')
  } catch (error) {
    await client.query('ROLLBACK');
    if (theimage) {
      await fs.promises.unlink(theimage).catch(console.error);
    }
    if (downloadpath) {
      await fs.promises.unlink(downloadpath).catch(console.error);
    }
    return res.status(500).send("failed to make a bloggy");
  } finally {
  client.release();
}
});

https.createServer({
    key: fs.readFileSync(path.join(__dirname, process.env.KEY)),
    cert: fs.readFileSync(path.join(__dirname, process.env.CERT))
}, app).listen(443, '0.0.0.0', () => {
    console.log('HTTPS running on port 443');
});
  