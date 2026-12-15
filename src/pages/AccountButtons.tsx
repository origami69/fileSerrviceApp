import { useId, useRef, useState } from 'react';
import './css/AccountButtons.css';

export function LogoutButton() {
    return (
        <form className='accountLogoutForm' method='POST' action='/logout'>
            <button className='accountButton' type='submit'>Logout</button>
        </form>
    );
}

export function GenerateCodeButton() {
    const popup = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const [specialCode, setSpecialCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [copyStatus, setCopyStatus] = useState('');

    async function generateCode() {
        setSpecialCode('');
        setError('');
        setCopyStatus('');
        setLoading(true);
        popup.current?.showModal();

        try {
            const response = await fetch('/specialCode', {
                method: 'POST',
                credentials: 'same-origin',
                cache: 'no-store'
            });

            if (response.status === 401 || response.status === 403) {
                throw new Error('Only an administrator can generate a code.');
            }
            if (!response.ok) {
                throw new Error('Failed to generate a code. Please try again.');
            }

            const data = await response.json();
            if (typeof data.theCode !== 'string' || !data.theCode) {
                throw new Error('No code was received from the server.');
            }
            setSpecialCode(data.theCode);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate a code.');
        } finally {
            setLoading(false);
        }
    }

    async function copyCode() {
        try {
            await navigator.clipboard.writeText(specialCode);
            setCopyStatus('Copied!');
        } catch {
            setCopyStatus('Copy unavailable. Select and copy the code manually.');
        }
    }

    return (
        <>
            <button className='accountButton' type='button'
                onClick={generateCode} disabled={loading}>
                {loading ? 'Generating...' : 'Generate Code'}
            </button>

            <dialog ref={popup} className='accountCodePopup' aria-labelledby={titleId}>
                <h2 id={titleId} className='accountCodeTitle'>Your Special Code</h2>

                {loading && <p role='status'>Generating code...</p>}
                {error && <p className='accountCodeError' role='alert'>{error}</p>}

                {specialCode && (
                    <>
                        <p>Give this code to the person you want to invite.</p>
                        <input className='accountCodeInput' type='text'
                            aria-label='Special code' value={specialCode}
                            readOnly onFocus={(e) => e.target.select()} />
                    </>
                )}

                <div className='accountCodeActions'>
                    {specialCode && (
                        <button className='accountButton' type='button' onClick={copyCode}>
                            Copy Code
                        </button>
                    )}
                    <button className='accountButton' type='button'
                        onClick={() => popup.current?.close()}>
                        Close
                    </button>
                </div>
                {copyStatus && <p className='accountCopyStatus' role='status'>{copyStatus}</p>}
            </dialog>
        </>
    );
}
