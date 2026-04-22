"""
Custom FedAvg Strategy with Metrics Logging
Extends Flower's FedAvg to track per-round metrics and
optionally push trained models to IPFS.
"""

from typing import Dict, List, Optional, Tuple, Union
import numpy as np

import flwr as fl
from flwr.common import (
    FitRes,
    Parameters,
    Scalar,
    ndarrays_to_parameters,
    parameters_to_ndarrays,
)
from flwr.server.client_proxy import ClientProxy


class FedAvgWithMetrics(fl.server.strategy.FedAvg):
    """
    Federated Averaging strategy with per-round metric aggregation.
    Logs loss and accuracy after each round and stores the final model.
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.round_metrics: List[Dict[str, float]] = []
        self.final_parameters: Optional[Parameters] = None

    def aggregate_fit(
        self,
        server_round: int,
        results: List[Tuple[ClientProxy, FitRes]],
        failures: List[Union[Tuple[ClientProxy, FitRes], BaseException]],
    ) -> Tuple[Optional[Parameters], Dict[str, Scalar]]:
        """
        Aggregate model updates from workers using FedAvg.
        Also logs per-round training metrics.
        """
        if not results:
            return None, {}

        # Standard FedAvg aggregation
        aggregated_parameters, aggregated_metrics = super().aggregate_fit(
            server_round, results, failures
        )

        # Collect metrics from each client
        losses = []
        accuracies = []
        num_examples_total = 0

        for _, fit_res in results:
            num_examples = fit_res.num_examples
            num_examples_total += num_examples
            if "loss" in fit_res.metrics:
                losses.append(fit_res.metrics["loss"] * num_examples)
            if "accuracy" in fit_res.metrics:
                accuracies.append(fit_res.metrics["accuracy"] * num_examples)

        # Compute weighted averages
        round_metric = {"round": server_round}
        if losses and num_examples_total > 0:
            round_metric["avg_loss"] = sum(losses) / num_examples_total
        if accuracies and num_examples_total > 0:
            round_metric["avg_accuracy"] = sum(accuracies) / num_examples_total
        round_metric["num_clients"] = len(results)
        round_metric["num_failures"] = len(failures)

        self.round_metrics.append(round_metric)
        self.final_parameters = aggregated_parameters

        print(f"[Round {server_round}] Metrics: {round_metric}")

        return aggregated_parameters, aggregated_metrics

    def get_metrics_history(self) -> List[Dict[str, float]]:
        """Return all round metrics collected so far."""
        return self.round_metrics

    def get_final_model_weights(self) -> Optional[List[np.ndarray]]:
        """Return the final aggregated model weights as numpy arrays."""
        if self.final_parameters is None:
            return None
        return parameters_to_ndarrays(self.final_parameters)
