import { useEffect, useState } from "react";
import { Link, useParams } from 'react-router';
import './Blogo.css'

export function Blog() {
 interface BlogPost {
    blogtitle: string;
    bodyText: string;
    datein: string;
    filer: string | null;
    fileid: string;
}

const [objs, setObjs] = useState<BlogPost | null>(null);

const { name } = useParams<{ name: string }>();

useEffect(() => {
    async function callers() {
        try {
            const user = await fetch(
                `/bruh/${encodeURIComponent(name ?? '')}`,
                {
                    method: 'GET'
                }
            );

            if (!user.ok) {
                throw new Error('Failed to retrieve blog');
            }

            const bruh: BlogPost = await user.json();

            setObjs(bruh);

        } catch (err) {
            console.error(err);
            setObjs(null);
        }
    }

    if (name) {
        callers();
    }
}, [name]);
  return (
    <div className="contains">
{objs && (
    <article className="Blog">

        <Link
            className="blogChange"
            reloadDocument
            to="/"
        >
            ← Back to Main Page
        </Link>

        <header className="blogHeader">
            <h1 className="miniTitle">
                {objs.blogtitle}
            </h1>

            <p className="blogDate">
                Published: {objs.datein}
            </p>
        </header>

        <div className="miniMessageHold">

            <p className="miniWords">
                {objs.bodyText}
            </p>

            {objs.filer && (
                <div className="blogAttachment">

                    <div className="attachmentInfo">
                        <h3 className="attachmentTitle">
                            Project Attachment
                        </h3>

                        <p className="attachmentDate">
                            Uploaded: {objs.datein}
                        </p>
                    </div>

                    <a
                        className="blogDownload"
                        href={`/download/${encodeURIComponent(objs.filer)}`}
                    >
                        Download File
                    </a>

                </div>
            )}

        </div>

    </article>
)}

</div>
  );
}
