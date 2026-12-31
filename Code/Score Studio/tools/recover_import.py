"""Copy a retained legacy checkpoint into durable job storage; never alter the original."""
import hashlib
import json
from pathlib import Path
import sys
import time
import zipfile
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import import_jobs


def recover(source, checkpoint):
    data = source.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    folder = import_jobs.job_folder(digest)
    folder.mkdir(parents=True, exist_ok=True)
    if (folder / 'state.json').exists():
        raise ValueError('A job already exists for this PDF; resume it instead.')
    target = folder / 'source.pdf'
    target.write_bytes(data)
    output = folder / 'output'
    output.mkdir(exist_ok=True)
    with zipfile.ZipFile(checkpoint) as old, zipfile.ZipFile(output / 'source.omr', 'w', zipfile.ZIP_DEFLATED) as new:
        for info in old.infolist():
            content = old.read(info.filename)
            if info.filename == 'book.xml':
                book = ET.fromstring(content)
                original = book.get('path')
                book.set('path', str(target))
                for node in book.iter('path'):
                    if node.text == original:
                        node.text = str(target)
                content = ET.tostring(book, encoding='utf-8', xml_declaration=True)
            new.writestr(info, content)
    state = dict(id=digest, digest=digest, name=source.name, extension='pdf', dpi=300,
                 status='paused', updated=time.time(), failed_pages=[], message='Recovered the previous import. Resume to continue saved pages.')
    state.update(import_jobs.checkpoint_progress(output / 'source.omr'))
    import_jobs.atomic_json(folder / 'state.json', state)
    print(json.dumps(state))


if __name__ == '__main__':
    recover(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
