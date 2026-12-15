import { useEffect, useState} from 'react';
import {debounce} from 'lodash'
import {Link} from 'react-router'
import { LogoutButton, GenerateCodeButton } from './AccountButtons';
import './css/Log.css';
import gfl from './assets/1855611.jpg'
import gfl2 from './assets/f63bb113d18b8c6a4e376c195a072479.webp'
import gfl3 from './assets/thumb-1920-935918.jpg'
export function Logged() {
interface Project {
    id: number;
    userid: number;
    blogtitle: string;
    descrip: string;
    imagepath: string;
    datein: string;
}
const [curr, setCurr] = useState<number>(0);
const [obj, setObj] = useState<Project[]>([]);
const [blogVisible, setBlogVisible] = useState<boolean>(false);
const [search, setSearch] = useState('');

const filteredProjects = obj.filter((thing) =>
    thing.blogtitle.toLowerCase().includes(search.trim().toLowerCase())
);
function plusSlides(event: React.MouseEvent<HTMLDivElement>) {
    if (event.currentTarget.className === 'next') {
        setCurr(prev => (prev + 1) % 3);
    } else if (event.currentTarget.className === 'prev') {
        setCurr(prev => (prev + 2) % 3);
    }
}

useEffect(() => {
    async function caller() {
        try {
            const getApi = await fetch('/serveMe', {
                method: 'GET',
            });

            if (!getApi.ok) {
                throw new Error('Failed to retrieve blogs');
            }

            const arrs: Project[] = await getApi.json();
            setObj(arrs);

        } catch (err) {
            console.error(err);
        }
    }

    caller();
}, []);
useEffect(() => {
    const pos = sessionStorage.getItem('scrollPosition');

    if (pos) {
        document.documentElement.scrollTop = Number(pos);
    }

    const updateValue = debounce((val: number) => {
        sessionStorage.setItem('scrollPosition', String(val));
    }, 100);

    const handleScroll = () => {
        updateValue(window.scrollY);
    };

    document.addEventListener('scroll', handleScroll);

    return () => {
        document.removeEventListener('scroll', handleScroll);
        updateValue.cancel();
    };
}, []);

function handleBlog() {
    setBlogVisible(prev => !prev);
}
async function removeBlog(blogId: number | string) {
    try {
        const response = await fetch(`/removeBlog/${blogId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            alert('Failed to delete blog');
            return;
        }

        window.location.reload();

    } catch (err) {
        console.error(err);
        alert('Failed to delete blog');
    }
}
  return (

    <div className="Logged">
    <h1 tabIndex={0} className='origami'>Origamis Blog Styled Filesharing Site</h1>
    <h2 tabIndex={0} className='story'>Feel free to grab whatever you want</h2>
    <div className='accountButtons'>
    <GenerateCodeButton />
    <LogoutButton />
</div>
    <div className="slideshow-container">
<div className="mySlides0 fade" style={{ display: curr === 0 ? 'block' : 'none' }}>
    <div className="numbertext">1 / 3</div>
    <img className="cute" src={gfl} alt="" />
</div>

<div className="mySlides1 fade" style={{ display: curr === 1 ? 'block' : 'none' }}>
    <div className="numbertext">2 / 3</div>
    <img className="cute" src={gfl2} alt="" />
</div>

<div className="mySlides2 fade" style={{ display: curr === 2 ? 'block' : 'none' }}>
    <div className="numbertext">3 / 3</div>
    <img className="cute" src={gfl3} alt="" />
</div>
<div className="prev" onClick={plusSlides}><svg pointerEvents='none'  viewBox="0 0 24 24">
    <path fill="currentColor" d="M20,9V15H12V19.84L4.16,12L12,4.16V9H20Z" />
</svg></div>
<div className="next" onClick={plusSlides}><svg pointerEvents='none' viewBox="0 0 24 24">
    <path fill="currentColor" d="M4,15V9H12V4.16L19.84,12L12,19.84V15H4Z" />
</svg></div>
</div>
<button className='startBlog' onClick={handleBlog}>Start a Blog!!!</button>
<Link className='master' to='Login' reloadDocument>Click To Login Admin</Link>
<div className="holdBlog" style={{ display: blogVisible ? 'flex' : 'none' }}>
<form className='createBlog' method="POST" action='/sendMessage' encType="multipart/form-data">
        <label htmlFor="blogName">Input a blog name</label>
        <input type="text" id='blogName' name='blogName' required />
        <label htmlFor="blogDescrip">Enter a description of blog</label>
        <input type="text" id='blogDescrip' name='blogDescrip' required />
        <label htmlFor='blogText'>Enter the blog text</label>
        <input type={'text'} id='blogText' name='blogText' required />
        <div className="visibility">
            <label htmlFor="visibility">Blog Visibility</label>
            <select id="visibility" name="visibility" defaultValue="view" required>
                <option value="view">Public - Everyone can view</option>
                <option value="users">Users - Logged-in users only</option>
                <option value="personal">Personal - Only you can view</option>
            </select>
        </div>
        <label htmlFor='blogImage'>Enter the blog image</label>
        <input type="file" accept="image/png" id="blogImage" name="blogImage" required/>
        <label htmlFor='fileDownload'>Enter Your File</label>
        <input type="file" id="fileDownload" name="fileDownload" required/>
        <input type='submit'/>
</form>

</div>
    <h3 className="projects" tabIndex={0}>Featured Files Shared</h3>
    <div className="Article">
        <div className="projectSearch">
    <input
        type="search"
        placeholder="Search projects..."
        aria-label="Search projects by title"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
    />
</div>
      <div className="projectHold">
        {filteredProjects.map((thing) => {
    return (
        <div className="project" key={thing.id}>
            <div className="projectDetail">

                <div className="imgPlace">
                    <img
                        className="imgplace"
                        src={thing.imagepath}
                        alt={thing.blogtitle}
                        loading="lazy"
                    />
                </div>

                <div className="imgDescrip">

                    <div className="projectTop">

                        <div className="projectText">
                            <h4 className="projectName">
                                {thing.blogtitle}
                            </h4>

                            <p className="projDes">
                                {thing.descrip}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="deleteBlog"
                            onClick={() => removeBlog(thing.id)}
                        >
                            Delete
                        </button>
                    </div>
                    <div className="projectMeta">
                        <p>{thing.datein}</p>
                        <p>{thing.userid}</p>
                    </div>

                    <Link
                        reloadDocument
                        to={`/Blog/${thing.id}`}
                        className="readNow"
                    >
                        Read Now!
                    </Link>

                </div>
            </div>
        </div>
    );
})}
    {filteredProjects.length === 0 && (
        <p className="noProjects">No projects found.</p>
    )}
      </div>
    </div>

   
    </div>

  );
}