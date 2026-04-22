"""
Flower Federated Learning Client (Worker Node)
Connects to the FL server, receives the global model,
trains locally, and sends weight updates back.
"""

import flwr as fl
from trainer import SimpleCNN, train_one_epoch, evaluate, get_dataloader
import torch
import numpy as np
from collections import OrderedDict


class AITrainingClient(fl.client.NumPyClient):
    """
    Flower client that trains a CNN model locally.
    Worker nodes never expose raw data – only weight updates are sent.
    """

    def __init__(self, device: str = "cpu"):
        self.device = torch.device(device)
        self.model = SimpleCNN().to(self.device)
        self.train_loader = get_dataloader(train=True)
        self.test_loader = get_dataloader(train=False)

    def get_parameters(self, config):
        """Return model parameters as numpy arrays."""
        return [
            val.cpu().numpy()
            for _, val in self.model.state_dict().items()
        ]

    def set_parameters(self, parameters):
        """Set model parameters from numpy arrays (received from server)."""
        params_dict = zip(self.model.state_dict().keys(), parameters)
        state_dict = OrderedDict(
            {k: torch.tensor(v) for k, v in params_dict}
        )
        self.model.load_state_dict(state_dict, strict=True)

    def fit(self, parameters, config):
        """
        Train the model locally for one epoch.
        Returns updated parameters, number of examples, and metrics.
        """
        self.set_parameters(parameters)

        # Train for one epoch
        loss = train_one_epoch(self.model, self.train_loader, self.device)
        accuracy = evaluate(self.model, self.test_loader, self.device)

        return (
            self.get_parameters(config={}),
            len(self.train_loader.dataset),
            {"loss": float(loss), "accuracy": float(accuracy)},
        )

    def evaluate(self, parameters, config):
        """Evaluate the model on local test data."""
        self.set_parameters(parameters)
        accuracy = evaluate(self.model, self.test_loader, self.device)

        return (
            float(1.0 - accuracy),       # loss
            len(self.test_loader.dataset),
            {"accuracy": float(accuracy)},
        )


def start_client(server_address: str = "localhost:8081"):
    """Start the Flower client and connect to the FL server."""
    # Use CUDA if available
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Starting FL client on device: {device}")

    client = AITrainingClient(device=device)
    fl.client.start_numpy_client(
        server_address=server_address,
        client=client,
    )


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Flower FL Client (Worker)")
    parser.add_argument("--server", type=str, default="localhost:8081")
    args = parser.parse_args()

    start_client(args.server)
