import './css/Login.css';
import './css/SignUp.css';
import { Link } from 'react-router';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';

// Escape special characters for the HTML pattern attribute (Unicode v mode).
const usernamePattern = String.raw`^[A-Za-z0-9!@#$%^&*\(\)_+\-=\[\]'"\\\|,.\/?\x60~]{4,20}$`;
const passwordPattern = String.raw`^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9])[A-Za-z0-9!@#$%^&*\(\)_+\-=\[\]'"\\\|,.\/?\x60~]{8,20}$`;

export function SignUp() {
    const passwordRef = useRef<HTMLInputElement>(null);
    const confirmRef = useRef<HTMLInputElement>(null);

    function check(input: HTMLInputElement) {
        const color = input.validity.valid ? 'green' : 'red';
        input.style.border = `1px solid ${color}`;
        input.style.outlineColor = color;
    }

    function confirmPassword() {
        const password = passwordRef.current;
        const confirm = confirmRef.current;
        if (!password || !confirm) return;

        const matches = confirm.value === password.value;
        confirm.setCustomValidity(matches ? '' : 'Passwords do not match.');

        if (confirm.value.length > 0) {
            check(confirm);
        } else {
            confirm.style.border = '';
            confirm.style.outlineColor = '';
        }
    }

    function pass(e: ChangeEvent<HTMLInputElement>) {
        check(e.currentTarget);
        confirmPassword();
    }

    return (
        <div className='Login SignUp'>
            <div className='signHolder'>
                <div className='signIn'>
                    <h2 className='title'>Welcome Origami~~Chan <br/>Please Create an Account</h2>
                    <form className='signIn' method='POST' action='/signUp'
                        onSubmit={(e) => {
                            confirmPassword();
                            if (!e.currentTarget.reportValidity()) e.preventDefault();
                        }}>
                        <label htmlFor='use'>Enter Username</label>
                        <input type='text' id='use' name='use'
                            pattern={usernamePattern} minLength={4} maxLength={20}
                            autoComplete='username' onChange={(e) => check(e.currentTarget)} required/>

                        <label htmlFor='pass'>Enter Password</label>
                        <input type='password' id='pass' name='pass' ref={passwordRef}
                            pattern={passwordPattern} minLength={8} maxLength={20}
                            title='8–20 characters, including uppercase, lowercase, a number and a special character.'
                            autoComplete='new-password' onChange={pass} required/>

                        <label htmlFor='confirmPass'>Confirm Password</label>
                        <input type='password' id='confirmPass' name='confirmPass' ref={confirmRef}
                            minLength={8} maxLength={20} autoComplete='new-password'
                            onChange={confirmPassword} required/>

                        <label htmlFor='specialCode'>Enter Special Code</label>
                        <input type='password' id='specialCode' name='specialCode'
                            autoComplete='off' required/>

                        <input type='submit' value='Sign Up'/>
                    </form>
                </div>
                <Link  reloadDocument className='backAgain' to='/'>Maybe You Are Lost???</Link>
                <Link reloadDocument className='backAgain' to='/Login'>Already Have an Account???</Link>
            </div>
        </div>
    );
}
