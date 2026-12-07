run: run-server run-client
run-server:
	@cd server && python3 main.py
run-client:
	@cd client && npm run dev

test:
	@cd client && npm test

lint:
	@cd client && npm run lint

format:
	@cd client && npm run format
