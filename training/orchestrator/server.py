"""
Flower Federated Learning Server
Runs the FL server that coordinates distributed training across GPU workers.
"""

import flwr as fl
from strategy import FedAvgWithMetrics


def start_fl_server(
    server_address: str = "0.0.0.0:8081",
    num_rounds: int = 5,
    min_clients: int = 2,
):
    """
    Start the Flower federated learning server.

    Args:
        server_address: Address to bind the FL server
        num_rounds: Number of federated learning rounds
        min_clients: Minimum number of clients to start a round
    """
    # Define the federated learning strategy
    strategy = FedAvgWithMetrics(
        min_fit_clients=min_clients,
        min_evaluate_clients=min_clients,
        min_available_clients=min_clients,
        fraction_fit=1.0,       # Use all available clients for training
        fraction_evaluate=1.0,  # Use all available clients for evaluation
    )

    # Start the server
    fl.server.start_server(
        server_address=server_address,
        config=fl.server.ServerConfig(num_rounds=num_rounds),
        strategy=strategy,
    )


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Flower FL Server")
    parser.add_argument("--address", type=str, default="0.0.0.0:8081")
    parser.add_argument("--rounds", type=int, default=5)
    parser.add_argument("--min-clients", type=int, default=2)
    args = parser.parse_args()

    print(f"Starting Flower FL server on {args.address}")
    print(f"  Rounds: {args.rounds}, Min clients: {args.min_clients}")
    start_fl_server(args.address, args.rounds, args.min_clients)
