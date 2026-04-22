"""
PyTorch Training Module
Simple CNN on CIFAR-10 for demonstration.
In production, this would load arbitrary models from IPFS.
"""

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms


# ─── Model Definition ───────────────────────────────────

class SimpleCNN(nn.Module):
    """
    A simple CNN for image classification.
    Architecture: Conv → ReLU → Pool → Conv → ReLU → Pool → FC → FC
    """

    def __init__(self, num_classes: int = 10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(128 * 4 * 4, 256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x


# ─── Data Loading ────────────────────────────────────────

def get_dataloader(
    train: bool = True,
    batch_size: int = 64,
    data_dir: str = "./data",
) -> DataLoader:
    """
    Get CIFAR-10 dataloader for training or testing.
    Data is automatically downloaded on first run.
    """
    transform = transforms.Compose([
        transforms.RandomHorizontalFlip() if train else transforms.Lambda(lambda x: x),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.4914, 0.4822, 0.4465],
            std=[0.2470, 0.2435, 0.2616],
        ),
    ])

    dataset = datasets.CIFAR10(
        root=data_dir,
        train=train,
        download=True,
        transform=transform,
    )

    return DataLoader(
        dataset,
        batch_size=batch_size,
        shuffle=train,
        num_workers=2,
        pin_memory=True,
    )


# ─── Training ───────────────────────────────────────────

def train_one_epoch(
    model: nn.Module,
    dataloader: DataLoader,
    device: torch.device,
    lr: float = 0.001,
) -> float:
    """
    Train the model for one epoch. Returns the average loss.
    """
    model.train()
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=lr)

    total_loss = 0.0
    num_batches = 0

    for inputs, targets in dataloader:
        inputs, targets = inputs.to(device), targets.to(device)

        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        num_batches += 1

    return total_loss / max(num_batches, 1)


# ─── Evaluation ─────────────────────────────────────────

def evaluate(
    model: nn.Module,
    dataloader: DataLoader,
    device: torch.device,
) -> float:
    """
    Evaluate the model on a dataset. Returns accuracy.
    """
    model.eval()
    correct = 0
    total = 0

    with torch.no_grad():
        for inputs, targets in dataloader:
            inputs, targets = inputs.to(device), targets.to(device)
            outputs = model(inputs)
            _, predicted = outputs.max(1)
            total += targets.size(0)
            correct += predicted.eq(targets).sum().item()

    return correct / max(total, 1)


if __name__ == "__main__":
    # Quick standalone test
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    model = SimpleCNN().to(device)
    train_loader = get_dataloader(train=True)
    test_loader = get_dataloader(train=False)

    for epoch in range(3):
        loss = train_one_epoch(model, train_loader, device)
        accuracy = evaluate(model, test_loader, device)
        print(f"Epoch {epoch + 1}: Loss={loss:.4f}, Accuracy={accuracy:.4f}")
