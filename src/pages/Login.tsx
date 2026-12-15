import './css/Login.css';
import {Link} from 'react-router'
import type { ChangeEvent } from 'react';
export function Login() {
    function pass(e: ChangeEvent<HTMLInputElement>) {
        const regex = /^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])[A-Za-z0-9!@#$%^&*()_+\-=[\]'"\\|,./?`~]{8,20}$/;

        if (regex.test(e.target.value) && e.target.value.length >= 3) {
            e.target.style.border = '1px solid green';
            e.target.style.outlineColor = 'green';
        } else {
            e.target.style.border = '1px solid red';
            e.target.style.outlineColor = 'red';
        }
    }

function check(e: ChangeEvent<HTMLInputElement>) {
    const regex = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]'"\\|,./?`~]{4,20}$/;

    if (regex.test(e.target.value)) {
        e.target.style.border = '1px solid green';
        e.target.style.outlineColor = 'green';
    } else {
        e.target.style.border = '1px solid red';
        e.target.style.outlineColor = 'red';
    }
}
  return (
    <div className="Login">
      <div className='signHolder'>
    <div className='signIn'>
    <h2 className='title'>Welcome Back Origami~~Chan <br/>Please Login Again</h2>
      <form className='signIn' method="POST" action='/signIn'>
        <label htmlFor='use'>Enter Username</label>
          <input type='text' id='use' name='use' pattern={"^[A-Za-z0-9!@#$%^&*()_+\\-=[\\]{}'\"\\\\|,./?`~]{4,20}$"}   minLength={4} maxLength={20} onChange={check}  required/>
          <label htmlFor='pass'>Enter Password</label>
          <input type='password' name='pass' id='pass' pattern={"^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])[A-Za-z0-9!@#$%^&*()_+\\-=[\\]{}'\"\\\\|,./?`~]{8,20}$"}   minLength={8} maxLength={20}onChange={pass} required/>
          <input type='submit'/>
      </form>
    </div>
   <div className='signLinks'>
    <Link reloadDocument className='backAgain' to='/'>
        Maybe You Are Lost???
    </Link>

    <Link reloadDocument className='backAgain' to='/SignUp'>
        Create An Account Here~
    </Link>
</div>
    </div>
</div>
  );
}




