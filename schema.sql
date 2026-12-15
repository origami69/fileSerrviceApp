--
-- PostgreSQL database dump
--

\restrict VdKuyY7874D6dpNpT8uVZtfJ0Kiq1XJ0fugD8ozEzvqPecs7hfAhjBLWvWi24QE

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-14 15:10:22

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_table_access_method = heap;

--
-- TOC entry 222 (class 1259 OID 49175)
-- Name: blog_post; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.blog_post (
    theid bigint NOT NULL,
    blogmaker bigint NOT NULL,
    blogname text NOT NULL,
    description text NOT NULL,
    bodytext text NOT NULL,
    imagepath text NOT NULL,
    madein timestamp with time zone DEFAULT now() NOT NULL,
    visibility text DEFAULT 'view'::text NOT NULL,
    CONSTRAINT blog_post_visibility_check CHECK ((visibility = ANY (ARRAY['view'::text, 'users'::text, 'personal'::text])))
);


--
-- TOC entry 221 (class 1259 OID 49174)
-- Name: blog_post_theid_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.blog_post ALTER COLUMN theid ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.blog_post_theid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 224 (class 1259 OID 49201)
-- Name: files; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.files (
    theid bigint NOT NULL,
    theblog bigint NOT NULL,
    filename text NOT NULL,
    filepath text NOT NULL
);


--
-- TOC entry 223 (class 1259 OID 49200)
-- Name: files_theid_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.files ALTER COLUMN theid ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.files_theid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 227 (class 1259 OID 49294)
-- Name: session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


--
-- TOC entry 226 (class 1259 OID 49220)
-- Name: special_code; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.special_code (
    theid bigint NOT NULL,
    usedby bigint,
    thecode text NOT NULL,
    starts timestamp with time zone DEFAULT now() NOT NULL,
    expires timestamp with time zone DEFAULT (now() + '1 day'::interval) NOT NULL,
    isused boolean DEFAULT false NOT NULL,
    usedat timestamp with time zone,
    CONSTRAINT special_code_check CHECK ((expires > starts))
);


--
-- TOC entry 225 (class 1259 OID 49219)
-- Name: special_code_theid_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.special_code ALTER COLUMN theid ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.special_code_theid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 220 (class 1259 OID 49159)
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    theid bigint NOT NULL,
    username text NOT NULL,
    passwords text NOT NULL,
    classname text DEFAULT 'user'::text NOT NULL,
    CONSTRAINT users_classname_check CHECK ((classname = ANY (ARRAY['user'::text, 'admin'::text])))
);


--
-- TOC entry 219 (class 1259 OID 49158)
-- Name: users_theid_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN theid ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_theid_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 4889 (class 2606 OID 49194)
-- Name: blog_post blog_post_imagepath_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_post
    ADD CONSTRAINT blog_post_imagepath_key UNIQUE (imagepath);


--
-- TOC entry 4891 (class 2606 OID 49192)
-- Name: blog_post blog_post_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_post
    ADD CONSTRAINT blog_post_pkey PRIMARY KEY (theid);


--
-- TOC entry 4893 (class 2606 OID 49213)
-- Name: files files_filepath_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.files
    ADD CONSTRAINT files_filepath_key UNIQUE (filepath);


--
-- TOC entry 4895 (class 2606 OID 49211)
-- Name: files files_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.files
    ADD CONSTRAINT files_pkey PRIMARY KEY (theid);


--
-- TOC entry 4902 (class 2606 OID 49303)
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- TOC entry 4897 (class 2606 OID 49235)
-- Name: special_code special_code_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.special_code
    ADD CONSTRAINT special_code_pkey PRIMARY KEY (theid);


--
-- TOC entry 4899 (class 2606 OID 49237)
-- Name: special_code special_code_thecode_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.special_code
    ADD CONSTRAINT special_code_thecode_key UNIQUE (thecode);


--
-- TOC entry 4885 (class 2606 OID 49171)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (theid);


--
-- TOC entry 4887 (class 2606 OID 49173)
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- TOC entry 4900 (class 1259 OID 49304)
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_session_expire" ON public.session USING btree (expire);


--
-- TOC entry 4903 (class 2606 OID 49195)
-- Name: blog_post blog_post_blogmaker_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blog_post
    ADD CONSTRAINT blog_post_blogmaker_fkey FOREIGN KEY (blogmaker) REFERENCES public.users(theid);


--
-- TOC entry 4904 (class 2606 OID 49214)
-- Name: files files_theblog_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.files
    ADD CONSTRAINT files_theblog_fkey FOREIGN KEY (theblog) REFERENCES public.blog_post(theid);


--
-- TOC entry 4905 (class 2606 OID 49238)
-- Name: special_code special_code_usedby_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.special_code
    ADD CONSTRAINT special_code_usedby_fkey FOREIGN KEY (usedby) REFERENCES public.users(theid);


-- Completed on 2026-12-14 15:10:22

--
-- PostgreSQL database dump complete
--

\unrestrict VdKuyY7874D6dpNpT8uVZtfJ0Kiq1XJ0fugD8ozEzvqPecs7hfAhjBLWvWi24QE

