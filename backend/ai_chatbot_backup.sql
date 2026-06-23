--
-- PostgreSQL database dump
--

\restrict j5BmlhIUshWmgV48MwxFIIHKcK4LCK0CCi5X01fhsV6ZjroLQvQDkjIARwduH2v

-- Dumped from database version 18.4 (Homebrew)
-- Dumped by pg_dump version 18.4 (Homebrew)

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

--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: arshhanda
--

CREATE TABLE public.chat_messages (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    role character varying NOT NULL,
    content text NOT NULL,
    "sessionId" uuid NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.chat_messages OWNER TO arshhanda;

--
-- Name: chat_sessions; Type: TABLE; Schema: public; Owner: arshhanda
--

CREATE TABLE public.chat_sessions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title character varying DEFAULT 'New Chat'::character varying NOT NULL,
    "userId" uuid NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.chat_sessions OWNER TO arshhanda;

--
-- Name: users; Type: TABLE; Schema: public; Owner: arshhanda
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "firstName" character varying NOT NULL,
    "lastName" character varying NOT NULL,
    email character varying NOT NULL,
    phone character varying NOT NULL,
    password character varying NOT NULL,
    "isPhoneVerified" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO arshhanda;

--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: arshhanda
--

COPY public.chat_messages (id, role, content, "sessionId", "createdAt") FROM stdin;
7e0d9d48-43bc-4a61-b33f-949a2f64ac72	user	What is Sorting	938963b6-d01b-46a5-b160-1b8e4d19a027	2026-06-10 11:48:35.519942
0b0150b1-3a9c-4acc-8a60-1649237a87ea	assistant	Sorting refers to the process of organizing items in a specific order or category. It's a fundamental concept in various fields, including:\n\n1. **Data analysis**: sorting data by size, value, date, or other characteristics to make it easier to understand and work with.\n2. **Classification**: categorizing objects, people, or things into groups based on common traits or features.\n3. **File management**: organizing files and documents in a logical and accessible way.\n\nThe goal of sorting is to create a more manageable, consistent, and easily navigable structure. It can be done manually or using algorithms and computer programs.\n\nDo you have a specific context or area related to sorting that I can help with?	938963b6-d01b-46a5-b160-1b8e4d19a027	2026-06-10 11:48:47.983305
31e0c02f-643a-4d8e-a197-39b985d6091c	user	Explain numpy	56503f9e-8e3d-4430-807d-61679a7b3973	2026-06-11 09:52:12.801206
a7d11fba-0145-4782-b4ea-bd374003a26b	assistant	**NumPy Overview**\n=====================\n\nNumPy (Numerical Python) is a library for working with arrays and mathematical operations in Python. It provides support for large, multi-dimensional arrays and matrices, and is the foundation of most scientific computing in Python.\n\n**Key Features:**\n\n*   **Multi-Dimensional Arrays**: NumPy provides a powerful N-dimensional array type called `ndarray`, which can be used to store and manipulate large datasets.\n*   **Vectorized Operations**: NumPy allows you to perform element-wise operations on entire arrays at once, making it much faster than working with Python lists or other data structures.\n*   **Mathematical Functions**: NumPy provides a wide range of mathematical functions for common operations such as linear algebra, statistics, and random number generation.\n\n**Benefits:**\n\n*   **Speed**: NumPy is designed to be much faster than working with Python lists or other data structures, making it ideal for large-scale numerical computations.\n*   **Memory Efficiency**: NumPy arrays are stored in a compact binary format that makes them more memory-efficient than Python lists or dictionaries.\n\n**Basic Usage:**\n```python\nimport numpy as np\n\n# Create a 1D array\narr = np.array([1, 2, 3, 4, 5])\n\n# Perform element-wise operations\nprint(arr * 2)  # [2, 4, 6, 8, 10]\n\n# Create a 2D array\narr_2d = np.array([[1, 2], [3, 4]])\n\n# Access individual elements\nprint(arr_2d[0, 0])  # 1\n\n# Perform matrix multiplication\nb = np.array([5, 6])\nprint(np.dot(arr_2d, b))  # [[19], [43]]\n```\n**Best Practices:**\n\n*   **Use `np.array()` to create arrays**: This function provides more control over the array creation process and is generally faster than using Python lists.\n*   **Use vectorized operations**: NumPy's element-wise operations are much faster than working with loops or list comprehensions.\n\nOverall, NumPy is an essential library for any Python developer working with numerical data.	56503f9e-8e3d-4430-807d-61679a7b3973	2026-06-11 09:52:35.260214
\.


--
-- Data for Name: chat_sessions; Type: TABLE DATA; Schema: public; Owner: arshhanda
--

COPY public.chat_sessions (id, title, "userId", "createdAt") FROM stdin;
938963b6-d01b-46a5-b160-1b8e4d19a027	What is Sorting	c0d654b3-1dbb-4a86-b877-ca6094b21bee	2026-06-10 11:48:35.503699
56503f9e-8e3d-4430-807d-61679a7b3973	Explain numpy	c0d654b3-1dbb-4a86-b877-ca6094b21bee	2026-06-11 09:52:12.757298
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: arshhanda
--

COPY public.users (id, "firstName", "lastName", email, phone, password, "isPhoneVerified", "createdAt", "updatedAt") FROM stdin;
d44af741-12ad-48ae-af60-72a011015232	Arshpreet	Kaur	handaarsh4@gmail.com	+919991057050	$2b$10$AH3WYxi7Mk662lEOCVAAFuB7X8PvO2OUYejF/ETcmuRqdic0PcuK6	t	2026-06-09 12:43:41.782274	2026-06-09 12:45:44.330934
c0d654b3-1dbb-4a86-b877-ca6094b21bee	Arsh	Handa	test@gmail.com	+91 9876543210	$2b$10$6KgBYLfFS9Nq/yTTaHmaWeEryMxZR3.QmXVpK9O9rR8Q/SoTEIlWW	t	2026-06-09 16:42:32.83591	2026-06-09 16:42:32.83591
\.


--
-- Name: chat_messages PK_40c55ee0e571e268b0d3cd37d10; Type: CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "PK_40c55ee0e571e268b0d3cd37d10" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: chat_sessions PK_efc151a4aafa9a28b73dedc485f; Type: CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.chat_sessions
    ADD CONSTRAINT "PK_efc151a4aafa9a28b73dedc485f" PRIMARY KEY (id);


--
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- Name: users UQ_a000cca60bcf04454e727699490; Type: CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_a000cca60bcf04454e727699490" UNIQUE (phone);


--
-- Name: chat_messages FK_a82476a8acdd6cd6936378cb72d; Type: FK CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_a82476a8acdd6cd6936378cb72d" FOREIGN KEY ("sessionId") REFERENCES public.chat_sessions(id) ON DELETE CASCADE;


--
-- Name: chat_sessions FK_d0320df1059d8a029a460f4161d; Type: FK CONSTRAINT; Schema: public; Owner: arshhanda
--

ALTER TABLE ONLY public.chat_sessions
    ADD CONSTRAINT "FK_d0320df1059d8a029a460f4161d" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict j5BmlhIUshWmgV48MwxFIIHKcK4LCK0CCi5X01fhsV6ZjroLQvQDkjIARwduH2v

