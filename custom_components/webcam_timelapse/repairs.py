"""Repair flows: the low-disk notice is acknowledged, nothing else."""

from __future__ import annotations

from typing import Any

from homeassistant.components.repairs import ConfirmRepairFlow, RepairsFlow
from homeassistant.core import HomeAssistant


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, Any] | None
) -> RepairsFlow:
    """Every fixable issue of this integration is a notice to confirm."""
    return ConfirmRepairFlow()
