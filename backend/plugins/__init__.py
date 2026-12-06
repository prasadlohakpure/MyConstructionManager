"""Plugin system for MyConstructionManager SaaS.

Downstream consumers (e.g., 0NEX/0NEX-ProjectManager) can drop plugin modules
into the plugins directory to add premium features without modifying the OSS
image. Plugins are auto-discovered on startup and can:

- Register additional FastAPI routes
- Register feature flags that gate premium behavior
- Extend existing models/services via monkey-patching or composition

All plugin code runs inside the same FastAPI process. Plugins must not modify
core OSS behavior unless explicitly designed as an extension point.
"""

import importlib
import os
import sys
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import FastAPI


class PluginManifest:
    """Declares plugin metadata and capabilities."""

    def __init__(
        self,
        name: str,
        version: str = "0.1.0",
        description: str = "",
        premium: bool = False,
        feature_flags: Optional[List[str]] = None,
    ):
        self.name = name
        self.version = version
        self.description = description
        self.premium = premium
        self.feature_flags = feature_flags or []


class PluginBase:
    """Base class for all plugins.

    Subclass this in your plugin module and expose a module-level
    ``PLUGIN`` variable containing an instance.
    """

    def __init__(self, manifest: PluginManifest):
        self.manifest = manifest

    def register_routes(self, app: FastAPI) -> None:
        """Register FastAPI routes. Override in subclass."""
        pass

    def on_startup(self, app: FastAPI) -> None:
        """Called after all routes are registered. Override in subclass."""
        pass

    def get_feature_flags(self) -> Dict[str, bool]:
        """Return feature flags provided by this plugin."""
        return {flag: False for flag in self.manifest.feature_flags}


# ---------------------------------------------------------------------------
# Plugin discovery
# ---------------------------------------------------------------------------

PLUGIN_DIR = Path(os.environ.get("PLUGIN_DIR", "/app/plugins"))


def discover_plugins() -> List[PluginBase]:
    """Discover and load all plugins from PLUGIN_DIR.

    Looks for .py files (excluding __init__.py) that expose a module-level
    ``PLUGIN`` variable which is an instance of PluginBase.
    """
    plugins: List[PluginBase] = []

    if not PLUGIN_DIR.exists():
        return plugins

    for path in sorted(PLUGIN_DIR.glob("*.py")):
        if path.name.startswith("_"):
            continue

        module_name = f"plugins.{path.stem}"
        try:
            spec = importlib.util.spec_from_file_location(module_name, path)
            if spec is None or spec.loader is None:
                continue
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)

            plugin_obj = getattr(module, "PLUGIN", None)
            if plugin_obj is None:
                continue
            if not isinstance(plugin_obj, PluginBase):
                continue

            plugins.append(plugin_obj)
        except Exception as exc:  # pragma: no cover
            print(
                f"[plugin] failed to load {path}: {exc}",
                file=sys.stderr,
            )

    return plugins


def register_plugins(app: FastAPI) -> List[PluginBase]:
    """Discover and register all plugins on the FastAPI app.

    Returns the list of loaded plugins.
    """
    plugins = discover_plugins()

    for plugin in plugins:
        try:
            plugin.register_routes(app)
        except Exception as exc:  # pragma: no cover
            name = plugin.manifest.name
            print(f"[plugin] {name}: route failed: {exc}", file=sys.stderr)

    for plugin in plugins:
        try:
            plugin.on_startup(app)
        except Exception as exc:  # pragma: no cover
            print(
                f"[plugin] {plugin.manifest.name}: startup failed: {exc}",
                file=sys.stderr,
            )

    return plugins


__all__ = [
    "PluginBase",
    "PluginManifest",
    "discover_plugins",
    "register_plugins",
]
