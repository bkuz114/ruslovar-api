# Ruslovar API

A FastAPI server that provides Russian noun declensions from the [sshra/database-russian-morphology](https://github.com/sshra/database-russian-morphology) dataset.

The API queries a local MySQL database containing Russian noun morphology data and returns structured JSON with full declension tables for any Russian noun.

## Features

- Resolve any declined noun to its dictionary form automatically.
- Return all singular and plural declensions, including rare and archaic forms.
- Strict mode for requiring dictionary form.
- Interactive Swagger UI documentation at `/docs`.
- Fully offline-capable: no CDN dependency for Swagger UI.
- Bilingual Web Client (Russian / English) for testing the API.
- CLI client for quick lookups from the terminal.

## Quickstart (Docker)

The project is fully containerized, with all needed images on Dockerhub. Both ARM and AMD64 architecture are supported. All you need to run it is Docker. If you don't have Docker or wish to have full control over each component, see [#quickstart-manual](#quickstart-manual)

### Requirements

- Docker with the Compose plugin (`docker compose`).

### Steps

1. Clone the repo

	```bash
	git clone https://github.com/bkuz114/ruslovar-api.git
	cd ruslovar-api
	```

2. Run Docker compose

	```bash
	docker compose up -d
	```

3. Open `http://127.0.0.1:8000/docs` (Swagger UI) and `http://127.0.0.1:8080` (Web Client) in your browser and make sure they work.

	Alternatively, run a test curl command:

	```bash
	curl "http://127.0.0.1:8000/api/v1/nouns/кролик/declensions"
	```

	**IMPORTANT**: It can take 2-3 minutes for the MySQL container to fully load on the first run. Until then, the API will be unreachable.

That's it

**Note: For custom network configurations (e.g. binding the containers to different local ports, accessing the containers on a remote machine rather than 127.0.0.1), see section [Custom Docker network configuration](#custom-docker-network-configuration)

## Quickstart (Manual)

If you don't have access to Docker, hate it, or want full control over each component, the manual process is also documented.

### Requirements

- Python 3.10+
- MySQL 8.0

### Steps

The detailed setup process is documented here: [Quickstart guide](docs/quickstart.md). In short:

1. Clone the repo

	```bash
	git clone https://github.com/bkuz114/ruslovar-api.git
	cd ruslovar-api
	```

2. Import and setup the `runouns` database (see [Database Setup](docs/database-setup.md))

3. Install dependencies for FastAPI server

	```bash
	python -m venv venv
	source venv/bin/activate  # or venv\Scripts\activate on Windows
	pip install -r requirements.txt
	```

4. Configure the FastAPI environment with details of your local `runouns` database

	```bash
	cp .env.example .env
	# then edit .env with details of your local runouns database
	```

5. Start the FastAPI server

	```bash
	python run.py
	```

6. Open `http://127.0.0.1:8000/docs` (Swagger UI) in your browser.

	Alternatively, run a test curl command:

	```bash
	curl "http://127.0.0.1:8000/api/v1/nouns/кролик/declensions"
	```

## CLI client

The repository includes a thin CLI client for testing the API from the terminal:

```bash
python client/cli/declensions.py --word кролик
```

By default, the client prints the API response as formatted JSON. For a human-readable table, use `--table`:

```bash
python client/cli/declensions.py --word кролик --table
```

Output:

```
Корень:          кролик
Род:             муж
Одушевлённость:  одушевлённое

Единственное число:
  Именительный  кролик
  Родительный   кролика
  Дательный     кролику
  Винительный   кролика
  Творительный  кроликом
  Предложный    кролике

Множественное число:
  Именительный  кролики
  Родительный   кроликов
  Дательный     кроликам
  Винительный   кроликов
  Творительный  кроликами
  Предложный    кроликах
```

The table output supports language selection (`--lang ru` or `--lang en`), colored terminal output (`--color always`, `--color never`, or the default `--color auto`), and alternate color themes (`--theme high_contrast`).

The client assumes the FastAPI server is running at `http://127.0.0.1:8000`. Use `--url` to point to a different base URL.

Run `python client/cli/declensions.py --help` for all options.

### Color support (Git Bash on Windows)

Git Bash does not always report itself as an interactive terminal. As a result, `--color auto` may not enable colored output even when the terminal supports it. If you are using Git Bash and want colored table output, pass `--color always`.

Example:

```bash
python client/cli/declensions.py --word кролик --table --color always
```

## Web Client

A browser-based web client is included in `client/web-client/`. It provides views for querying Russian nouns.

### Single Noun Lookup

- Select **Single Word** from the view dropdown.
- Enter a Russian noun in the input field (e.g., `кролик`).
- Optionally enable strict mode to require dictionary form.
- Press Enter or click the submit button.
- View the declension table.

### Batch Noun Lookup

- Select **Batch Lookup** from the view dropdown.
- Upload a plain text file containing one word per line.
- Optionally use `#` headings to organize words into categories.
- Optionally include YAML frontmatter for file metadata (e.g., `title`).
- Click the submit button to send the batch request.
- Results are grouped by category and displayed in collapsible sections.

Example batch file:

```
---
Title: Рыбалка
---

# Рыбы
щука
окунь
судак
сом

# Снаряжение
удочка
спиннинг
катушка
```

Ready-made batch files are available in `client/web-client/batch-examples/`, organized by case, dialect, frequency, grammar, vocabulary, and other categories.

The web client supports both Russian and English UI. Toggle the language using the buttons in the top right corner. Your preference is saved in browser local storage.

### Running the web client

The web client is included in the Docker setup, running in its own nginx container on port `8080`. After running `docker compose up`, you can view it at `http://127.0.0.1:8080`.

For the non-Docker route:

1. Start a **separate** web server for the Web Client:

	```bash
	cd client/web-client
	python -m http.server 8080
	```

	(or your preferred web server)

2. Open `http://127.0.0.1:8080` in your browser.

(see [Web Client README](client/web-client/README.md) for further info.)

## Custom Docker network customization

The containerized setup includes three containers:

1. `ruslovar-db` (MySql service running the modified sshra database)
2. `ruslovar-api` (FastAPI server)
3. `ruslovar-client` (the web client you will access in your browser)

All three containers run in the same Docker network.

The images that get pulled from Dockerhub when you create the containers assume that this Docker network will be built on the **same machine** that you are accessing the web client from. It also defaults to binding to the following ports on the machine the containers are built on:

1. 8000 (`ruslovar-api`: the FastAPI server)
2. 8080 (`ruslovar-client`: the web client)

If you wish to alter this setup, see the instructions below.

### **I want to run the containers on a different machine than the one I will access them from**

By default, the web client sends HTTP requests to the FastAPI server at `http://127.0.0.1:8000`. This URL is determined via `client/web-client/config.json` which is bind-mounted into the web client's container.

**Important:** JavaScript executes in the user's browser, not inside the web-client container. Therefore, `127.0.0.1` refers to the machine running the browser.

If you wish to run your containers on a remote machine that you access via an IP address, do the following:

1. Edit `client/web-client/config.json` and update the API hostname. For example, if your containers are running on `192.20.5.1`:

    ```json
    {
      "api_base_url": "http://192.20.5.1:8000"
    }
    ```

    (note: the web-client container `client/web-client/config.json`

2. If your containers are already running, recreate the web-client service to ensure you get the local changes:

    ```bash
    docker compose up -d --force-recreate web-client
    ```

### **I want to expose my containers on different ports**

By default, the Docker containers will attempt to bind to the following ports on the machine running the Docker network:

- `8000` (FastAPI server)
- `8080` (web client)
- `3306` (MySQL server)

If these ports are already in use on the machine where you will run the containers, you can update them using the instructions below.

#### Bind the web client's container to a local port other than `8080`

For example, suppose you want to bind the web client's container to port `8092` rather than `8080`:

1. Edit `compose.yml` (in the repository root) and update the **first part** of the `ports` mapping in the `web-client` section (the port before `:`):

    ```yaml
    web-client:
      image: ikzv/ruslovar-client:latest
      restart: unless-stopped
      container_name: ruslovar-client
      ports:
        - "8092:80"
      depends_on:
        - api
    ```

2. Recreate your containers:

    ```bash
    docker compose up -d
    ```

#### Bind the FastAPI container to a local port other than `8000`

For example, suppose you want to bind the FastAPI server container to port `8002` rather than `8000`:

1. Edit `compose.yml` (in the repository root) and update the **first part** of the `ports` mapping in the `api` section (the port before `:`):

    ```yaml
    api:
      image: ikzv/ruslovar-api:latest
      restart: unless-stopped
      container_name: ruslovar-api
      ports:
        - "8002:8000"
    ```

2. Edit `client/web-client/config.json` and update the URL for HTTP requests to the FastAPI server to reflect the port change:

    ```json
    {
      "api_base_url": "http://127.0.0.1:8002"
    }
    ```

    (Note: The example above assumes you are accessing the containers from the same machine where the Docker network is. If you are accessing from another machine, replace `127.0.0.1` with the Docker host's IP address.)

3. If your containers are already running, recreate the web-client service to ensure you get the local changes:

    ```bash
    docker compose up -d --force-recreate web-client
    ```

## Documentation

- [Quickstart](docs/quickstart.md) — setup and run instructions.
- [Database Setup](docs/database-setup.md) — preparing the MySQL database.
- [Database Schema](docs/database.md) — structure of the underlying data.
- [API Contract](docs/api.md) — endpoint and response documentation.
- [Developer Guide](docs/developer/developer-guide.md) — architecture, request lifecycle, and extension guide.
- [CLI client README](client/cli/README.md) — CLI client demo usage.
- [Web client README](client/web-client/README.md) — Web client usage.
- [Grammar Translations](docs/grammar-translations.md) — Russian and English translations for grammar terms used in the application.

## License

MIT
